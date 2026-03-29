import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { canManageHoraires, resolveDashboardScope } from "@/lib/permissions";
import { canModifyHoraire } from "@/lib/access";
import { fichierRefSchema } from "@/lib/validators";
import Horaire from "@/models/Horaire";
import Filiere from "@/models/Filiere";

const patchSchema = z.object({
  fichier: fichierRefSchema.optional(),
  dateDebut: z.string().optional(),
  dateFin: z.string().optional(),
  status: z.enum(["actif", "archiver"]).optional(),
  filiereId: z.string().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !canManageHoraires(session)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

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

  const horaire = await Horaire.findById(id).lean();
  if (!horaire) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  if (!(await canModifyHoraire(session, { filiereId: horaire.filiereId as mongoose.Types.ObjectId }))) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.fichier !== undefined) update.fichier = parsed.data.fichier;
  if (parsed.data.status !== undefined) update.status = parsed.data.status;
  if (parsed.data.dateDebut) {
    const d = new Date(parsed.data.dateDebut);
    if (Number.isNaN(d.getTime())) {
      return NextResponse.json({ error: "Date début invalide" }, { status: 400 });
    }
    update.dateDebut = d;
  }
  if (parsed.data.dateFin) {
    const d = new Date(parsed.data.dateFin);
    if (Number.isNaN(d.getTime())) {
      return NextResponse.json({ error: "Date fin invalide" }, { status: 400 });
    }
    update.dateFin = d;
  }
  if (session.user.role !== "secretaire" && parsed.data.filiereId) {
    const fid = new mongoose.Types.ObjectId(parsed.data.filiereId);
    const f = await Filiere.findById(fid).lean();
    if (!f) return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
    const scope = await resolveDashboardScope(session);
    if (scope !== "all" && !scope.some((x) => x.equals(fid))) {
      return NextResponse.json({ error: "Filière hors périmètre" }, { status: 403 });
    }
    update.filiereId = fid;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Aucun changement" }, { status: 400 });
  }

  await Horaire.findByIdAndUpdate(id, update);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !canManageHoraires(session)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "ID invalide" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const horaire = await Horaire.findById(id).lean();
  if (!horaire) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  if (!(await canModifyHoraire(session, { filiereId: horaire.filiereId as mongoose.Types.ObjectId }))) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  await Horaire.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
