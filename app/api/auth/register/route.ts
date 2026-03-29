import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Filiere from "@/models/Filiere";

const registerSchema = z.object({
  nom: z.string().min(1, "Nom requis").max(120),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Mot de passe : au moins 6 caractères"),
  matricule: z.string().max(40).optional().nullable(),
  filiereId: z.string().min(1, "Choisissez une filière"),
});

/**
 * Inscription publique réservée aux étudiants (rôle forcé côté serveur).
 */
export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(json);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    const first =
      Object.values(msg).flat()[0] ?? "Données invalides";
    return NextResponse.json({ error: first }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  const exists = await User.findOne({ email });
  if (exists) {
    return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 });
  }

  if (!mongoose.isValidObjectId(parsed.data.filiereId)) {
    return NextResponse.json({ error: "Filière invalide" }, { status: 400 });
  }

  const filiereId = new mongoose.Types.ObjectId(parsed.data.filiereId);
  const f = await Filiere.findById(filiereId).lean();
  if (!f) {
    return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
  }

  const mat = parsed.data.matricule?.trim();
  const hash = await bcrypt.hash(parsed.data.password, 10);

  await User.create({
    nom: parsed.data.nom.trim(),
    email,
    password: hash,
    role: "etudiant",
    matricule: mat || undefined,
    filiereId,
    domainesIds: [],
  });

  return NextResponse.json({ ok: true });
}
