/**
 * Teste la résolution DNS SRV (comme pour mongodb+srv://).
 * Usage : node scripts/diagnose-mongo-srv.mjs
 * Ou : node scripts/diagnose-mongo-srv.mjs cluster.7bp3n9m.mongodb.net
 */
import dns from "node:dns/promises";

const host = process.argv[2] ?? "cluster.7bp3n9m.mongodb.net";
const name = `_mongodb._tcp.${host}`;

console.log("SRV query:", name);
try {
  const records = await dns.resolveSrv(name);
  console.log("OK —", records.length, "enregistrement(s) SRV :");
  console.table(records);
} catch (err) {
  console.error("ÉCHEC — même cause que querySrv dans Node :");
  console.error(err.message);
  console.error("\n→ Corrigez le DNS (1.1.1.1 / 8.8.8.8), désactivez VPN/Pi-hole, ou utilisez une URI mongodb:// sans +srv (voir docs/SETUP.md).");
  process.exit(1);
}
