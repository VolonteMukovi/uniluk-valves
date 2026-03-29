import { connectDB } from "@/lib/mongodb";
import Horaire from "@/models/Horaire";
import Publication from "@/models/Publication";
import Filiere from "@/models/Filiere";
import "@/models/Categorie";
import type { FilterQuery } from "mongoose";

const PAGE_SIZE = 12;

export type HoraireListItem = {
  _id: string;
  fichier: string;
  dateDebut: string;
  dateFin: string;
  filiere?: { nom: string; code: string } | null;
};

export async function getPublicHoraires(params: {
  page?: number;
  filiereCode?: string;
  q?: string;
  /** Si défini, remplace la taille de page (max 50) — ex. aperçu accueil. */
  limit?: number;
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

  const query = {
    status: "actif" as const,
    ...filiereFilter,
  };

  const [raw, total] = await Promise.all([
    Horaire.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("filiereId", "nom code")
      .lean(),
    Horaire.countDocuments(query),
  ]);

  const items: HoraireListItem[] = raw.map((h) => {
    const pop = h.filiereId as unknown as { nom?: string; code?: string } | null;
    return {
      _id: h._id.toString(),
      fichier: h.fichier,
      dateDebut: new Date(h.dateDebut).toISOString(),
      dateFin: new Date(h.dateFin).toISOString(),
      filiere: pop && typeof pop === "object" && "nom" in pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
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
};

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
    .lean();

  const [raw, total] = await Promise.all([find, Publication.countDocuments(query)]);

  const items: PublicationListItem[] = raw.map((p) => {
    const pop = p.filiereId as unknown as { nom?: string; code?: string } | null;
    const cat = p.categorieId as unknown as { nom?: string } | null;
    return {
      _id: p._id.toString(),
      titre: p.titre,
      description: p.description ?? "",
      type: p.type,
      createdAt: new Date(p.createdAt).toISOString(),
      images: p.images ?? [],
      filiere: pop && typeof pop === "object" && "nom" in pop
        ? { nom: pop.nom ?? "", code: pop.code ?? "" }
        : null,
      categorie:
        cat && typeof cat === "object" && "nom" in cat
          ? { nom: cat.nom ?? "" }
          : null,
    };
  });

  return { items, total, page };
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
