import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import Categorie from "@/models/Categorie";
import Publication from "@/models/Publication";

const patchSchema = z.object({
  nom: z.string().min(1).optional(),
  description: z.string().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session);
  if (forbidden) return forbidden;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const c = await Categorie.findById(id);
  if (!c) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  if (parsed.data.nom !== undefined) c.nom = parsed.data.nom.trim();
  if (parsed.data.description !== undefined) c.description = parsed.data.description.trim();
  await c.save();

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session);
  if (forbidden) return forbidden;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const cid = new mongoose.Types.ObjectId(id);
  const used = await Publication.countDocuments({ categorieId: cid });
  if (used > 0) {
    return NextResponse.json(
      { error: "Des publications utilisent encore cette catégorie." },
      { status: 400 }
    );
  }

  await Categorie.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
