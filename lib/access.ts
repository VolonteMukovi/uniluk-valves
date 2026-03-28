import type { Session } from "next-auth";
import mongoose from "mongoose";
import {
  canManageCommunications,
  canManageHoraires,
  canPublishScientifique,
  resolveDashboardScope,
} from "@/lib/permissions";

type HoraireLean = { filiereId: mongoose.Types.ObjectId };

export async function canModifyHoraire(
  session: Session,
  horaire: HoraireLean
): Promise<boolean> {
  if (!canManageHoraires(session)) return false;
  if (session.user.role === "admin") return true;
  const scope = await resolveDashboardScope(session);
  if (scope === "all") return true;
  return scope.some((id) => id.equals(horaire.filiereId));
}

type PubLean = {
  type: "communication" | "scientifique";
  filiereId: mongoose.Types.ObjectId | null;
  auteurId: mongoose.Types.ObjectId;
};

export async function canModifyPublication(
  session: Session,
  pub: PubLean
): Promise<boolean> {
  if (session.user.role === "admin") return true;

  if (pub.type === "communication") {
    if (!canManageCommunications(session)) return false;
    if (session.user.role !== "secretaire") return false;
    if (!pub.filiereId) return false;
    const scope = await resolveDashboardScope(session);
    if (scope === "all") return true;
    return scope.some((id) => id.equals(pub.filiereId));
  }

  if (!canPublishScientifique(session)) return false;
  if (session.user.role === "etudiant") {
    return pub.auteurId.equals(new mongoose.Types.ObjectId(session.user.id));
  }
  if (session.user.role === "secretaire") {
    if (!pub.filiereId) return true;
    const scope = await resolveDashboardScope(session);
    if (scope === "all") return true;
    return scope.some((id) => id.equals(pub.filiereId));
  }
  return false;
}
