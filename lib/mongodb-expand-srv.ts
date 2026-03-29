import dns from "node:dns";

/**
 * Transforme mongodb+srv:// en mongodb:// en résolvant SRV + TXT via un Resolver
 * dédié (DNS publics). Contourne querySrv ECONNREFUSED quand le résolveur système
 * refuse les requêtes SRV, même si dns.setServers() ne suffit pas pour le driver.
 *
 * Spécification : https://www.mongodb.com/docs/manual/reference/connection-string/#dns-seedlist-connection-format
 */
export async function expandSrvToMongoDbUri(srvUri: string): Promise<string> {
  if (!srvUri.startsWith("mongodb+srv://")) {
    return srvUri;
  }

  const without = srvUri.slice("mongodb+srv://".length);
  const at = without.lastIndexOf("@");
  const userInfo = at >= 0 ? without.slice(0, at) : "";
  const hostPathQuery = at >= 0 ? without.slice(at + 1) : without;

  const m = hostPathQuery.match(/^([^/?]+)(\/[^?]*)?(\?[^#]*)?$/);
  if (!m) {
    throw new Error("URI mongodb+srv invalide (hôte / chemin).");
  }
  const hostname = m[1];
  const pathname = m[2] ?? "";
  const search = (m[3] ?? "").replace(/^\?/, "");

  const servers =
    process.env.MONGODB_USE_SYSTEM_DNS_ONLY === "true"
      ? undefined
      : process.env.MONGODB_DNS_SERVERS?.trim()
        ? process.env.MONGODB_DNS_SERVERS.split(/[,;\s]+/).filter(Boolean)
        : ["8.8.8.8", "1.1.1.1"];

  const ResolverClass = dns.promises.Resolver;
  const resolver = new ResolverClass();
  if (servers?.length) {
    resolver.setServers(servers);
  }

  const srvName = `_mongodb._tcp.${hostname}`;
  const srvRecords = await resolver.resolveSrv(srvName);

  srvRecords.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.name.localeCompare(b.name);
  });

  const hosts = srvRecords.map((r) => `${r.name}:${r.port}`).join(",");

  let txtMerged = "";
  try {
    const txt = await resolver.resolveTxt(hostname);
    for (const parts of txt) {
      txtMerged += parts.join("");
    }
  } catch {
    /* pas d’enregistrement TXT */
  }

  const fromTxt = new URLSearchParams(txtMerged.replace(/^&+/, ""));
  const fromUri = new URLSearchParams(search);

  for (const [key, value] of fromUri.entries()) {
    fromTxt.set(key, value);
  }

  if (!fromTxt.has("ssl") && !fromTxt.has("tls")) {
    fromTxt.set("tls", "true");
  }

  const qs = fromTxt.toString();
  const auth = userInfo ? `${userInfo}@` : "";

  return `mongodb://${auth}${hosts}${pathname || "/"}${qs ? `?${qs}` : ""}`;
}
