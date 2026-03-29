import mongoose from "mongoose";
import User from "@/models/User";
import Filiere from "@/models/Filiere";
import { connectDB } from "@/lib/mongodb";

/**
 * Filière utilisée pour les publications / horaires d’un secrétaire (profil DB, pas le body client).
 * Vérifie que la filière appartient à l’un des domaines assignés.
 */
export async function loadPublishingFiliereIdForSecretaire(
  userId: string
): Promise<
  | { ok: true; filiereId: mongoose.Types.ObjectId }
  | { ok: false; error: string; status: number }
> {
  const conn = await connectDB();
  if (!conn) {
    return { ok: false, error: "Base de données indisponible", status: 503 };
  }
  const u = await User.findById(userId).select("role filiereId domainesIds").lean();
  if (!u || u.role !== "secretaire") {
    return { ok: false, error: "Rôle non autorisé", status: 403 };
  }
  if (!u.filiereId) {
    return {
      ok: false,
      error:
        "Filière de rattachement non définie pour ce compte secrétaire. Un administrateur doit l’assigner (Utilisateurs).",
      status: 400,
    };
  }
  const filiereId = u.filiereId as mongoose.Types.ObjectId;
  const f = await Filiere.findById(filiereId).select("domaineId").lean();
  if (!f) {
    return { ok: false, error: "Filière introuvable", status: 404 };
  }
  const doms = (u.domainesIds ?? []) as mongoose.Types.ObjectId[];
  if (doms.length === 0) {
    return {
      ok: false,
      error: "Aucun domaine assigné : le secrétaire doit avoir au moins un domaine coché.",
      status: 400,
    };
  }
  const domSet = new Set(doms.map((d) => d.toString()));
  const fd = f.domaineId as mongoose.Types.ObjectId;
  if (!domSet.has(fd.toString())) {
    return {
      ok: false,
      error: "La filière de rattachement n’appartient pas aux domaines du secrétaire.",
      status: 403,
    };
  }
  return { ok: true, filiereId };
}

export async function assertSecretaireFiliereMatchesDomains(
  filiereId: mongoose.Types.ObjectId,
  domainesIds: mongoose.Types.ObjectId[]
): Promise<{ ok: true } | { ok: false; error: string }> {
  const conn = await connectDB();
  if (!conn) return { ok: false, error: "Base de données indisponible" };
  if (domainesIds.length === 0) {
    return { ok: false, error: "Au moins un domaine est requis pour un secrétaire." };
  }
  const f = await Filiere.findById(filiereId).select("domaineId").lean();
  if (!f) return { ok: false, error: "Filière introuvable" };
  const d = f.domaineId as mongoose.Types.ObjectId;
  const set = new Set(domainesIds.map((x) => x.toString()));
  if (!set.has(d.toString())) {
    return {
      ok: false,
      error: "La filière doit appartenir à l’un des domaines cochés pour ce secrétaire.",
    };
  }
  return { ok: true };
}
