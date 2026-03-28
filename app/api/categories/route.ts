import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import Categorie from "@/models/Categorie";

const createSchema = z.object({
  nom: z.string().min(1),
  description: z.string().optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const rows = await Categorie.find({}).sort({ nom: 1 }).lean();
  return NextResponse.json({
    categories: rows.map((c) => ({
      id: c._id.toString(),
      nom: c.nom,
      description: c.description ?? "",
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

  const doc = await Categorie.create({
    nom: parsed.data.nom.trim(),
    description: parsed.data.description?.trim() ?? "",
  });

  return NextResponse.json({ id: doc._id.toString() });
}
