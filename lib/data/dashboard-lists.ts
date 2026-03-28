import { connectDB } from "@/lib/mongodb";
import Horaire from "@/models/Horaire";
import Publication from "@/models/Publication";
import mongoose from "mongoose";

export async function listHorairesDashboard(scope: mongoose.Types.ObjectId[] | "all") {
  const conn = await connectDB();
  if (!conn) return [];
  const q =
    scope === "all"
      ? {}
      : { filiereId: { $in: scope } };
  const rows = await Horaire.find(q).sort({ createdAt: -1 }).limit(80).populate("filiereId", "nom code").lean();
  return rows.map((h) => ({
    _id: h._id.toString(),
    fichier: h.fichier,
    status: h.status,
    dateDebut: new Date(h.dateDebut).toISOString(),
    dateFin: new Date(h.dateFin).toISOString(),
    filiere:
      h.filiereId && typeof h.filiereId === "object" && "nom" in h.filiereId
        ? {
            nom: (h.filiereId as { nom?: string }).nom ?? "",
            code: (h.filiereId as { code?: string }).code ?? "",
          }
        : null,
  }));
}

export async function listPublicationsDashboard(
  scope: mongoose.Types.ObjectId[] | "all",
  type: "communication" | "scientifique"
) {
  const conn = await connectDB();
  if (!conn) return [];
  const base: Record<string, unknown> = { type };
  if (scope !== "all") {
    base.$or = [{ filiereId: { $in: scope } }, { filiereId: null }];
  }
  const rows = await Publication.find(base)
    .sort({ createdAt: -1 })
    .limit(80)
    .populate("filiereId", "nom code")
    .lean();
  return rows.map((p) => ({
    _id: p._id.toString(),
    titre: p.titre,
    status: p.status,
    createdAt: new Date(p.createdAt).toISOString(),
    filiere:
      p.filiereId && typeof p.filiereId === "object" && "nom" in p.filiereId
        ? {
            nom: (p.filiereId as { nom?: string }).nom ?? "",
            code: (p.filiereId as { code?: string }).code ?? "",
          }
        : null,
  }));
}
