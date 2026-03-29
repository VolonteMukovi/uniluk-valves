import mongoose from "mongoose";
import dns from "node:dns";
import { expandSrvToMongoDbUri } from "@/lib/mongodb-expand-srv";

if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

let missingUriLogged = false;

/** Dernière URI lue depuis l’env (évite de réutiliser une expansion SRV pour une autre chaîne). */
let lastEnvUri = "";

let resolvedConnectUri: string | null = null;
let resolveUriPromise: Promise<string> | null = null;

async function uriForConnection(raw: string): Promise<string> {
  if (!raw.startsWith("mongodb+srv://")) {
    return raw;
  }
  if (process.env.MONGODB_SKIP_SRV_EXPAND === "true") {
    return raw;
  }
  if (process.env.MONGODB_USE_SYSTEM_DNS_ONLY === "true") {
    return raw;
  }
  if (resolvedConnectUri && lastEnvUri === raw) {
    return resolvedConnectUri;
  }
  if (!resolveUriPromise || lastEnvUri !== raw) {
    lastEnvUri = raw;
    resolveUriPromise = expandSrvToMongoDbUri(raw).then((u) => {
      resolvedConnectUri = u;
      return u;
    });
  }
  return resolveUriPromise;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (process.env.NODE_ENV !== "production") {
  global.mongooseCache = cache;
}

/**
 * Lit MONGODB_URI à chaque appel : obligatoire pour les scripts (seed) qui chargent
 * dotenv après le hoisting des import — sinon l’URI serait figée vide au chargement du module.
 */
export async function connectDB(): Promise<typeof mongoose | null> {
  const raw = process.env.MONGODB_URI?.trim() ?? "";

  if (!raw) {
    if (
      process.env.NODE_ENV === "development" &&
      !missingUriLogged &&
      process.env.NEXT_RUNTIME !== "edge"
    ) {
      missingUriLogged = true;
      console.warn(
        "[UNILUK] MONGODB_URI manquant : créez .env.local (voir .env.example et docs/SETUP.md)."
      );
    }
    return null;
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = (async () => {
      const uri = await uriForConnection(raw);
      return mongoose.connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 25_000,
      });
    })();
  }

  try {
    cache.conn = await cache.promise;
  } catch (e) {
    cache.promise = null;
    resolvedConnectUri = null;
    resolveUriPromise = null;
    throw e;
  }
  return cache.conn;
}
