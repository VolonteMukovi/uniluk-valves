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
  const rows = await Horaire.find(q)
    .sort({ createdAt: -1 })
    .limit(80)
    .populate("filiereId", "nom code")
    .lean();
  return rows.map((h) => ({
    _id: h._id.toString(),
    fichier: h.fichier,
    status: h.status,
    dateDebut: new Date(h.dateDebut).toISOString(),
    dateFin: new Date(h.dateFin).toISOString(),
    filiereId:
      h.filiereId && typeof h.filiereId === "object" && "_id" in h.filiereId
        ? (h.filiereId as { _id: mongoose.Types.ObjectId })._id.toString()
        : String(h.filiereId),
    filiere:
      h.filiereId && typeof h.filiereId === "object" && "nom" in h.filiereId
        ? {
            nom: (h.filiereId as { nom?: string }).nom ?? "",
            code: (h.filiereId as { code?: string }).code ?? "",
          }
        : null,
  }));
}

export type DashboardPublicationRow = {
  _id: string;
  titre: string;
  description: string;
  status: string;
  createdAt: string;
  type: "communication" | "scientifique";
  filiereId: string | null;
  filiere: { nom: string; code: string } | null;
  categorieId: string | null;
  images: string[];
  auteurId: string;
};

export async function listPublicationsDashboard(
  scope: mongoose.Types.ObjectId[] | "all",
  type: "communication" | "scientifique"
): Promise<DashboardPublicationRow[]> {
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

  return rows.map((p) => {
    const filiereIdRaw = p.filiereId;
    let filiereId: string | null = null;
    if (filiereIdRaw) {
      filiereId =
        typeof filiereIdRaw === "object" && "_id" in filiereIdRaw
          ? (filiereIdRaw as { _id: mongoose.Types.ObjectId })._id.toString()
          : String(filiereIdRaw);
    }
    const pop =
      filiereIdRaw && typeof filiereIdRaw === "object" && "nom" in filiereIdRaw
        ? (filiereIdRaw as { nom?: string; code?: string })
        : null;
    return {
      _id: p._id.toString(),
      titre: p.titre,
      description: p.description ?? "",
      status: p.status,
      createdAt: new Date(p.createdAt).toISOString(),
      type: p.type as "communication" | "scientifique",
      filiereId,
      filiere: pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
      categorieId: p.categorieId ? p.categorieId.toString() : null,
      images: p.images ?? [],
      auteurId: p.auteurId.toString(),
    };
  });
}
