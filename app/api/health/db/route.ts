import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import mongoose from "mongoose";

export const runtime = "nodejs";

/**
 * Vérifie que MONGODB_URI est défini et que la connexion Mongoose répond.
 * GET /api/health/db
 */
export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI non configuré" },
      { status: 503 }
    );
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { ok: false, error: "Connexion impossible" },
        { status: 503 }
      );
    }
    await mongoose.connection.db?.admin().ping();
    return NextResponse.json({
      ok: true,
      readyState: mongoose.connection.readyState,
      name: mongoose.connection.name,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur inconnue";
    const srvFailed =
      /querySrv|ECONNREFUSED|ENOTFOUND|ESERVFAIL/i.test(message);
    return NextResponse.json(
      {
        ok: false,
        error: message,
        ...(srvFailed
          ? {
              hint:
                "Échec DNS SRV : le projet force déjà 8.8.8.8/1.1.1.1 pour mongodb+srv (sauf MONGODB_USE_SYSTEM_DNS_ONLY). " +
                "Si ça persiste : pare-feu bloque le DNS UDP 53 vers Internet, ou réseau d’entreprise — utilisez une URI mongodb:// standard depuis Atlas, ou npm run diagnose:mongo-srv. Voir docs/SETUP.md §7.",
            }
          : {}),
      },
      { status: 503 }
    );
  }
}
