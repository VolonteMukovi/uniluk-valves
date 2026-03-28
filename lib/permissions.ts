import type { Session } from "next-auth";
import mongoose from "mongoose";
import Filiere from "@/models/Filiere";
import { connectDB } from "@/lib/mongodb";

/** Périmètre filières pour les agrégats dashboard & listes filtrées. */
export async function resolveDashboardScope(
  session: Session
): Promise<mongoose.Types.ObjectId[] | "all"> {
  if (session.user.role === "admin") return "all";
  if (session.user.role === "etudiant") {
    if (session.user.filiereId)
      return [new mongoose.Types.ObjectId(session.user.filiereId)];
    return [];
  }
  return filiereIdsForSecretaire(session);
}

/** Filières qu’un secrétaire peut gérer (via ses domaines). */
export async function filiereIdsForSecretaire(session: Session): Promise<
  mongoose.Types.ObjectId[] | "all"
> {
  if (session.user.role === "admin") return "all";
  if (session.user.role !== "secretaire") return [];
  const domaines = session.user.domainesIds ?? [];
  if (domaines.length === 0) return [];
  const conn = await connectDB();
  if (!conn) return [];
  const ids = domaines
    .filter(Boolean)
    .map((id) => new mongoose.Types.ObjectId(id));
  const rows = await Filiere.find({ domaineId: { $in: ids } })
    .select("_id")
    .lean();
  return rows.map((r) => r._id as mongoose.Types.ObjectId);
}

export function canManageHoraires(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "admin" || session.user.role === "secretaire";
}

export function canManageCommunications(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "admin" || session.user.role === "secretaire";
}

export function canManageUsers(session: Session | null): boolean {
  return session?.user?.role === "admin";
}

export function canPublishScientifique(session: Session | null): boolean {
  if (!session?.user) return false;
  return (
    session.user.role === "admin" ||
    session.user.role === "secretaire" ||
    session.user.role === "etudiant"
  );
}
