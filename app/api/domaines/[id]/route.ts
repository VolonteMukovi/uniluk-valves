import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import Domaine from "@/models/Domaine";
import Filiere from "@/models/Filiere";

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

  const d = await Domaine.findById(id);
  if (!d) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  if (parsed.data.nom !== undefined) d.nom = parsed.data.nom.trim();
  if (parsed.data.description !== undefined) d.description = parsed.data.description.trim();
  await d.save();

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

  const fid = new mongoose.Types.ObjectId(id);
  const used = await Filiere.countDocuments({ domaineId: fid });
  if (used > 0) {
    return NextResponse.json(
      { error: "Supprimez ou déplacez d’abord les filières liées à ce domaine." },
      { status: 400 }
    );
  }

  await Domaine.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
