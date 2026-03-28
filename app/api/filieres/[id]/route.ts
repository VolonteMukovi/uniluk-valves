import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import Filiere from "@/models/Filiere";
import Domaine from "@/models/Domaine";
import User from "@/models/User";
import Horaire from "@/models/Horaire";

const patchSchema = z.object({
  nom: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  domaineId: z.string().optional(),
  responsableId: z.string().optional().nullable(),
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

  const f = await Filiere.findById(id);
  if (!f) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  if (parsed.data.nom !== undefined) f.nom = parsed.data.nom.trim();
  if (parsed.data.code !== undefined) f.code = parsed.data.code.trim().toUpperCase();
  if (parsed.data.domaineId) {
    const did = new mongoose.Types.ObjectId(parsed.data.domaineId);
    const dom = await Domaine.findById(did).lean();
    if (!dom) return NextResponse.json({ error: "Domaine introuvable" }, { status: 404 });
    f.domaineId = did;
  }
  if (parsed.data.responsableId !== undefined) {
    if (!parsed.data.responsableId) {
      f.responsableId = null;
    } else {
      const rid = new mongoose.Types.ObjectId(parsed.data.responsableId);
      const u = await User.findById(rid).lean();
      if (!u) return NextResponse.json({ error: "Responsable introuvable" }, { status: 404 });
      f.responsableId = rid;
    }
  }

  await f.save();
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
  const [users, horaires] = await Promise.all([
    User.countDocuments({ filiereId: fid }),
    Horaire.countDocuments({ filiereId: fid }),
  ]);
  if (users > 0 || horaires > 0) {
    return NextResponse.json(
      {
        error:
          "Des utilisateurs ou horaires sont encore rattachés à cette filière. Réaffectez-les d’abord.",
      },
      { status: 400 }
    );
  }

  await Filiere.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
