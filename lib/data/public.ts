import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Horaire from "@/models/Horaire";
import Publication from "@/models/Publication";
import Filiere from "@/models/Filiere";
import "@/models/Categorie";
import "@/models/User";
import { authorFromPopulatedUser, type PublicAuthorInfo } from "@/lib/publisher-display";
import {
  getHorairePeriodeCalendrier,
  horairePeriodeMongoMatch,
  type HorairePeriodeCalendrier,
} from "@/lib/horaire-periode-calendrier";
import type { FilterQuery } from "mongoose";

const PAGE_SIZE = 12;

export type HoraireListItem = {
  _id: string;
  fichier: string;
  dateDebut: string;
  dateFin: string;
  filiere?: { nom: string; code: string } | null;
  auteur: PublicAuthorInfo | null;
  /** Actif tant que la date de fin (jour UTC) n’est pas passée ; sinon Archivé. */
  periodeCalendrier: HorairePeriodeCalendrier;
};

export async function getPublicHoraires(params: {
  page?: number;
  filiereCode?: string;
  q?: string;
  /** Si défini, remplace la taille de page (max 50) — ex. aperçu accueil. */
  limit?: number;
  /** Filtre sur la période (dates) : actif = fin ≥ aujourd’hui (UTC), archive = fin passée. */
  periodeCalendrier?: "actif" | "archive" | "all";
}): Promise<{ items: HoraireListItem[]; total: number; page: number }> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(params.limit ?? PAGE_SIZE, 50);
  const skip = (page - 1) * pageSize;

  const conn = await connectDB();
  if (!conn) {
    return { items: [], total: 0, page };
  }

  const filiereFilter: FilterQuery<unknown> = {};
  if (params.filiereCode?.trim()) {
    const f = await Filiere.findOne({
      code: params.filiereCode.trim().toUpperCase(),
    })
      .select("_id")
      .lean();
    if (f) filiereFilter.filiereId = f._id;
    else return { items: [], total: 0, page };
  }

  const periode =
    params.periodeCalendrier === "actif" || params.periodeCalendrier === "archive"
      ? params.periodeCalendrier
      : undefined;

  const query: FilterQuery<unknown> = {
    status: "actif" as const,
    ...filiereFilter,
    ...(periode ? horairePeriodeMongoMatch(periode) : {}),
  };

  const [raw, total] = await Promise.all([
    Horaire.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("filiereId", "nom code")
      .populate("createdBy", "nom role")
      .lean(),
    Horaire.countDocuments(query),
  ]);

  const items: HoraireListItem[] = raw.map((h) => {
    const pop = h.filiereId as unknown as { nom?: string; code?: string } | null;
    const dateFin = new Date(h.dateFin).toISOString();
    return {
      _id: h._id.toString(),
      fichier: h.fichier,
      dateDebut: new Date(h.dateDebut).toISOString(),
      dateFin,
      filiere: pop && typeof pop === "object" && "nom" in pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
      auteur: authorFromPopulatedUser(h.createdBy),
      periodeCalendrier: getHorairePeriodeCalendrier(dateFin),
    };
  });

  return { items, total, page };
}

export type PublicationListItem = {
  _id: string;
  titre: string;
  description: string;
  type: "communication" | "scientifique";
  createdAt: string;
  images: string[];
  filiere?: { nom: string; code: string } | null;
  categorie?: { nom: string } | null;
  auteur: PublicAuthorInfo | null;
};

function mapPublicationLean(p: {
  _id: mongoose.Types.ObjectId;
  titre: string;
  description?: string;
  type: "communication" | "scientifique";
  createdAt: Date;
  images?: string[];
  filiereId?: unknown;
  categorieId?: unknown;
  auteurId?: unknown;
}): PublicationListItem {
  const pop = p.filiereId as { nom?: string; code?: string } | null;
  const cat = p.categorieId as { nom?: string } | null;
  return {
    _id: p._id.toString(),
    titre: p.titre,
    description: p.description ?? "",
    type: p.type,
    createdAt: new Date(p.createdAt).toISOString(),
    images: p.images ?? [],
    filiere:
      pop && typeof pop === "object" && "nom" in pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
    categorie:
      cat && typeof cat === "object" && "nom" in cat ? { nom: cat.nom ?? "" } : null,
    auteur: authorFromPopulatedUser(p.auteurId),
  };
}

export async function getPublicPublications(params: {
  page?: number;
  type?: "communication" | "scientifique" | "all";
  q?: string;
  limit?: number;
}): Promise<{ items: PublicationListItem[]; total: number; page: number }> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(params.limit ?? PAGE_SIZE, 50);
  const skip = (page - 1) * pageSize;

  const conn = await connectDB();
  if (!conn) {
    return { items: [], total: 0, page };
  }

  const query: FilterQuery<unknown> = { status: "actif" };
  if (params.type && params.type !== "all") {
    query.type = params.type;
  }
  if (params.q?.trim()) {
    const esc = params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(esc, "i");
    query.$or = [{ titre: rx }, { description: rx }];
  }

  const find = Publication.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize)
    .populate("filiereId", "nom code")
    .populate("categorieId", "nom")
    .populate("auteurId", "nom role")
    .lean();

  const [raw, total] = await Promise.all([find, Publication.countDocuments(query)]);

  const items: PublicationListItem[] = raw.map((p) =>
    mapPublicationLean(
      p as {
        _id: mongoose.Types.ObjectId;
        titre: string;
        description?: string;
        type: "communication" | "scientifique";
        createdAt: Date;
        images?: string[];
        filiereId?: unknown;
        categorieId?: unknown;
        auteurId?: unknown;
      },
    ),
  );

  return { items, total, page };
}

/** Détail public (actif uniquement), type imposé pour l’URL /communications vs /publications. */
export async function getPublicPublicationById(
  id: string,
  type: "communication" | "scientifique"
): Promise<PublicationListItem | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const conn = await connectDB();
  if (!conn) return null;
  const raw = await Publication.findOne({
    _id: new mongoose.Types.ObjectId(id),
    status: "actif",
    type,
  })
    .populate("filiereId", "nom code")
    .populate("categorieId", "nom")
    .populate("auteurId", "nom role")
    .lean();
  if (!raw) return null;
  return mapPublicationLean(raw as Parameters<typeof mapPublicationLean>[0]);
}

export async function getPublicHoraireById(id: string): Promise<HoraireListItem | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const conn = await connectDB();
  if (!conn) return null;
  const raw = await Horaire.findOne({
    _id: new mongoose.Types.ObjectId(id),
    status: "actif",
  })
    .populate("filiereId", "nom code")
    .populate("createdBy", "nom role")
    .lean();
  if (!raw) return null;
  const pop = raw.filiereId as unknown as { nom?: string; code?: string } | null;
  const dateFin = new Date(raw.dateFin).toISOString();
  return {
    _id: raw._id.toString(),
    fichier: raw.fichier,
    dateDebut: new Date(raw.dateDebut).toISOString(),
    dateFin,
    filiere:
      pop && typeof pop === "object" && "nom" in pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
    auteur: authorFromPopulatedUser(raw.createdBy),
    periodeCalendrier: getHorairePeriodeCalendrier(dateFin),
  };
}

export async function listFiliereCodes(): Promise<{ _id: string; nom: string; code: string }[]> {
  const conn = await connectDB();
  if (!conn) return [];
  const rows = await Filiere.find({}).select("nom code").sort({ nom: 1 }).lean();
  return rows.map((f) => ({
    _id: f._id.toString(),
    nom: f.nom,
    code: f.code,
  }));
}
