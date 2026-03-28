import { connectDB } from "@/lib/mongodb";
import Horaire from "@/models/Horaire";
import Publication from "@/models/Publication";
import User from "@/models/User";
import mongoose from "mongoose";

export async function getDashboardStats(params: {
  role: "admin" | "secretaire" | "etudiant";
  allowedFiliereIds: mongoose.Types.ObjectId[] | "all";
}) {
  const conn = await connectDB();
  if (!conn) {
    return {
      horairesActifs: 0,
      communicationsActives: 0,
      publicationsActives: 0,
      utilisateurs: 0,
    };
  }

  const isAll = params.allowedFiliereIds === "all";
  const ids = isAll ? [] : params.allowedFiliereIds;

  const horairesFilter = isAll
    ? { status: "actif" as const }
    : { status: "actif" as const, filiereId: { $in: ids } };

  const commFilter = isAll
    ? { status: "actif" as const, type: "communication" as const }
    : {
        status: "actif" as const,
        type: "communication" as const,
        $or: [{ filiereId: { $in: ids } }, { filiereId: null }],
      };

  const sciFilter = isAll
    ? { status: "actif" as const, type: "scientifique" as const }
    : {
        status: "actif" as const,
        type: "scientifique" as const,
        $or: [{ filiereId: { $in: ids } }, { filiereId: null }],
      };

  const [horairesActifs, communicationsActives, publicationsActives, utilisateurs] =
    await Promise.all([
      Horaire.countDocuments(horairesFilter),
      Publication.countDocuments(commFilter),
      Publication.countDocuments(sciFilter),
      params.role === "admin" ? User.countDocuments({}) : 0,
    ]);

  return {
    horairesActifs,
    communicationsActives,
    publicationsActives,
    utilisateurs,
  };
}
