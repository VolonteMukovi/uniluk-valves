import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import Filiere from "@/models/Filiere";
import Domaine from "@/models/Domaine";
import User from "@/models/User";

const createSchema = z.object({
  nom: z.string().min(1),
  code: z.string().min(1),
  domaineId: z.string().min(1),
  responsableId: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const rows = await Filiere.find({})
    .populate("domaineId", "nom")
    .sort({ nom: 1 })
    .lean();

  return NextResponse.json({
    filieres: rows.map((f) => ({
      id: f._id.toString(),
      nom: f.nom,
      code: f.code,
      domaineId: f.domaineId
        ? typeof f.domaineId === "object" && "_id" in f.domaineId
          ? (f.domaineId as { _id: mongoose.Types.ObjectId })._id.toString()
          : String(f.domaineId)
        : "",
      domaineNom:
        f.domaineId && typeof f.domaineId === "object" && "nom" in f.domaineId
          ? String((f.domaineId as { nom?: string }).nom)
          : "",
      responsableId: f.responsableId?.toString() ?? null,
    })),
  });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session);
  if (forbidden) return forbidden;

  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const domaineId = new mongoose.Types.ObjectId(parsed.data.domaineId);
  const dom = await Domaine.findById(domaineId).lean();
  if (!dom) {
    return NextResponse.json({ error: "Domaine introuvable" }, { status: 404 });
  }

  let responsableId: mongoose.Types.ObjectId | null = null;
  if (parsed.data.responsableId) {
    responsableId = new mongoose.Types.ObjectId(parsed.data.responsableId);
    const u = await User.findById(responsableId).lean();
    if (!u) return NextResponse.json({ error: "Responsable introuvable" }, { status: 404 });
  }

  const code = parsed.data.code.trim().toUpperCase();
  const doc = await Filiere.create({
    nom: parsed.data.nom.trim(),
    code,
    domaineId,
    responsableId,
  });

  return NextResponse.json({ id: doc._id.toString() });
}
