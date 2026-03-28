import { connectDB } from "@/lib/mongodb";
import Domaine from "@/models/Domaine";
import Filiere from "@/models/Filiere";
import Categorie from "@/models/Categorie";

export async function listDomainesAdmin() {
  const conn = await connectDB();
  if (!conn) return [];
  const rows = await Domaine.find({}).sort({ nom: 1 }).lean();
  return rows.map((d) => ({
    id: d._id.toString(),
    nom: d.nom,
    description: d.description ?? "",
  }));
}

export async function listFilieresAdmin() {
  const conn = await connectDB();
  if (!conn) return [];
  const rows = await Filiere.find({}).sort({ nom: 1 }).lean();
  return rows.map((f) => ({
    _id: f._id.toString(),
    nom: f.nom,
    code: f.code,
    domaineId: f.domaineId.toString(),
    responsableId: f.responsableId?.toString() ?? null,
  }));
}

export async function listCategoriesAdmin() {
  const conn = await connectDB();
  if (!conn) return [];
  const rows = await Categorie.find({}).sort({ nom: 1 }).lean();
  return rows.map((c) => ({
    id: c._id.toString(),
    nom: c.nom,
    description: c.description ?? "",
  }));
}
