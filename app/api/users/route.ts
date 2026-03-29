import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAuth, requireAdmin } from "@/lib/api/route-helpers";
import User from "@/models/User";
import Filiere from "@/models/Filiere";
import Domaine from "@/models/Domaine";
import { assertSecretaireFiliereMatchesDomains } from "@/lib/secretaire-filiere";

const createSchema = z.object({
  nom: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["admin", "secretaire", "etudiant"]),
  matricule: z.string().optional().nullable(),
  filiereId: z.string().optional().nullable(),
  domainesIds: z.array(z.string()).optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;
  const forbidden = requireAdmin(auth.session);
  if (forbidden) return forbidden;

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  const users = await User.find({})
    .select("nom email role matricule filiereId domainesIds createdAt")
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  return NextResponse.json({
    users: users.map((u) => ({
      id: u._id.toString(),
      nom: u.nom,
      email: u.email,
      role: u.role,
      matricule: u.matricule ?? null,
      filiereId: u.filiereId?.toString() ?? null,
      domainesIds: (u.domainesIds ?? []).map((d) => d.toString()),
      createdAt: u.createdAt,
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

  const exists = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (exists) {
    return NextResponse.json({ error: "Email déjà utilisé" }, { status: 409 });
  }

  const domainesIds: mongoose.Types.ObjectId[] = [];
  if (parsed.data.domainesIds?.length) {
    for (const did of parsed.data.domainesIds) {
      if (!mongoose.isValidObjectId(did)) {
        return NextResponse.json({ error: "Domaine invalide" }, { status: 400 });
      }
      const d = await Domaine.findById(did).lean();
      if (!d) return NextResponse.json({ error: "Domaine introuvable" }, { status: 404 });
      domainesIds.push(new mongoose.Types.ObjectId(did));
    }
  }

  let filiereId: mongoose.Types.ObjectId | null = null;
  if (parsed.data.filiereId) {
    filiereId = new mongoose.Types.ObjectId(parsed.data.filiereId);
    const f = await Filiere.findById(filiereId).lean();
    if (!f) return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
  }

  if (parsed.data.role === "secretaire") {
    if (!filiereId) {
      return NextResponse.json(
        { error: "Les secrétaires doivent avoir une filière de rattachement (publications et horaires automatiques)." },
        { status: 400 }
      );
    }
    const check = await assertSecretaireFiliereMatchesDomains(filiereId, domainesIds);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
  }

  const hash = await bcrypt.hash(parsed.data.password, 10);
  const doc = await User.create({
    nom: parsed.data.nom.trim(),
    email: parsed.data.email.toLowerCase().trim(),
    password: hash,
    role: parsed.data.role,
    matricule: parsed.data.matricule?.trim() || undefined,
    filiereId,
    domainesIds,
  });

  return NextResponse.json({ id: doc._id.toString() });
}
