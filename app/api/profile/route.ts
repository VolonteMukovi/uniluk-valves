import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireAuth } from "@/lib/api/route-helpers";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const patchSchema = z.object({
  nom: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  currentPassword: z.string().optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const u = await User.findById(auth.session.user.id)
    .select("nom email role matricule filiereId domainesIds createdAt")
    .lean();
  if (!u) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  return NextResponse.json({
    nom: u.nom,
    email: u.email,
    role: u.role,
    matricule: u.matricule ?? null,
    filiereId: u.filiereId?.toString() ?? null,
    domainesIds: (u.domainesIds ?? []).map((d) => d.toString()),
    createdAt: u.createdAt,
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const me = await User.findById(auth.session.user.id);
  if (!me) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  if (parsed.data.password) {
    const cur = parsed.data.currentPassword ?? "";
    const ok = await bcrypt.compare(cur, me.password);
    if (!ok) {
      return NextResponse.json(
        { error: "Mot de passe actuel incorrect." },
        { status: 400 }
      );
    }
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.nom !== undefined) update.nom = parsed.data.nom.trim();
  if (parsed.data.email !== undefined) {
    const email = parsed.data.email.toLowerCase().trim();
    if (email !== me.email) {
      const taken = await User.findOne({ email });
      if (taken) {
        return NextResponse.json({ error: "Email déjà utilisé" }, { status: 409 });
      }
    }
    update.email = email;
  }
  if (parsed.data.password) {
    update.password = await bcrypt.hash(parsed.data.password, 10);
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Aucun changement" }, { status: 400 });
  }

  await User.findByIdAndUpdate(auth.session.user.id, update);
  return NextResponse.json({ ok: true });
}
