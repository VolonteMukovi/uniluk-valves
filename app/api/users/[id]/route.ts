import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Filiere from "@/models/Filiere";
import Domaine from "@/models/Domaine";
import { assertSecretaireFiliereMatchesDomains } from "@/lib/secretaire-filiere";

const patchSchema = z.object({
  nom: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["admin", "secretaire", "etudiant"]).optional(),
  matricule: z.string().optional().nullable(),
  filiereId: z.string().optional().nullable(),
  domainesIds: z.array(z.string()).optional(),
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

  const target = await User.findById(id).lean();
  if (!target) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  if (parsed.data.role && parsed.data.role !== "admin" && target.role === "admin") {
    const admins = await User.countDocuments({ role: "admin" });
    if (admins <= 1) {
      return NextResponse.json(
        { error: "Impossible de retirer le dernier administrateur." },
        { status: 400 }
      );
    }
  }

  if (parsed.data.email && parsed.data.email.toLowerCase() !== target.email) {
    const taken = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (taken) {
      return NextResponse.json({ error: "Email déjà utilisé" }, { status: 409 });
    }
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.nom !== undefined) update.nom = parsed.data.nom.trim();
  if (parsed.data.email !== undefined) update.email = parsed.data.email.toLowerCase().trim();
  if (parsed.data.role !== undefined) update.role = parsed.data.role;
  if (parsed.data.matricule !== undefined) {
    update.matricule = parsed.data.matricule?.trim() || null;
  }
  if (parsed.data.password) {
    update.password = await bcrypt.hash(parsed.data.password, 10);
  }

  if (parsed.data.filiereId !== undefined) {
    if (!parsed.data.filiereId) {
      update.filiereId = null;
    } else {
      const fid = new mongoose.Types.ObjectId(parsed.data.filiereId);
      const f = await Filiere.findById(fid).lean();
      if (!f) return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
      update.filiereId = fid;
    }
  }

  if (parsed.data.domainesIds !== undefined) {
    const domainesIds: mongoose.Types.ObjectId[] = [];
    for (const did of parsed.data.domainesIds) {
      if (!mongoose.isValidObjectId(did)) {
        return NextResponse.json({ error: "Domaine invalide" }, { status: 400 });
      }
      const d = await Domaine.findById(did).lean();
      if (!d) return NextResponse.json({ error: "Domaine introuvable" }, { status: 404 });
      domainesIds.push(new mongoose.Types.ObjectId(did));
    }
    update.domainesIds = domainesIds;
  }

  const nextRole = (parsed.data.role ?? target.role) as "admin" | "secretaire" | "etudiant";
  const nextFiliereId =
    parsed.data.filiereId !== undefined
      ? parsed.data.filiereId
        ? new mongoose.Types.ObjectId(parsed.data.filiereId)
        : null
      : (target.filiereId as mongoose.Types.ObjectId | null);
  const nextDomaines =
    parsed.data.domainesIds !== undefined
      ? (update.domainesIds as mongoose.Types.ObjectId[])
      : ((target.domainesIds ?? []) as mongoose.Types.ObjectId[]);

  if (nextRole === "secretaire") {
    if (!nextFiliereId) {
      return NextResponse.json(
        { error: "Les secrétaires doivent avoir une filière de rattachement." },
        { status: 400 }
      );
    }
    const check = await assertSecretaireFiliereMatchesDomains(nextFiliereId, nextDomaines);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Aucun changement" }, { status: 400 });
  }

  await User.findByIdAndUpdate(id, update);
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

  if (auth.session.user.id === id) {
    return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte." }, { status: 400 });
  }

  const target = await User.findById(id).lean();
  if (!target) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  if (target.role === "admin") {
    const admins = await User.countDocuments({ role: "admin" });
    if (admins <= 1) {
      return NextResponse.json(
        { error: "Impossible de supprimer le dernier administrateur." },
        { status: 400 }
      );
    }
  }

  await User.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
