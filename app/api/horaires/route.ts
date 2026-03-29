import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { canManageHoraires, resolveDashboardScope } from "@/lib/permissions";
import { loadPublishingFiliereIdForSecretaire } from "@/lib/secretaire-filiere";
import Horaire from "@/models/Horaire";
import Filiere from "@/models/Filiere";
import { fichierRefSchema } from "@/lib/validators";

const bodySchema = z.object({
  /** Ignoré pour le rôle secrétaire (filière imposée par le profil). */
  filiereId: z.string().optional(),
  fichier: fichierRefSchema,
  dateDebut: z.string(),
  dateFin: z.string(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !canManageHoraires(session)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  let filiereId: mongoose.Types.ObjectId;
  if (session.user.role === "secretaire") {
    const sec = await loadPublishingFiliereIdForSecretaire(session.user.id);
    if (!sec.ok) {
      return NextResponse.json({ error: sec.error }, { status: sec.status });
    }
    filiereId = sec.filiereId;
  } else {
    const raw = parsed.data.filiereId?.trim();
    if (!raw) {
      return NextResponse.json({ error: "Filière requise" }, { status: 400 });
    }
    filiereId = new mongoose.Types.ObjectId(raw);
  }

  const filiere = await Filiere.findById(filiereId).lean();
  if (!filiere) {
    return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
  }

  const scope = await resolveDashboardScope(session);
  if (scope !== "all" && !scope.some((id) => id.equals(filiereId))) {
    return NextResponse.json({ error: "Filière hors périmètre" }, { status: 403 });
  }

  const dateDebut = new Date(parsed.data.dateDebut);
  const dateFin = new Date(parsed.data.dateFin);
  if (Number.isNaN(dateDebut.getTime()) || Number.isNaN(dateFin.getTime())) {
    return NextResponse.json({ error: "Dates invalides" }, { status: 400 });
  }

  await Horaire.create({
    filiereId,
    fichier: parsed.data.fichier,
    dateDebut,
    dateFin,
    createdBy: new mongoose.Types.ObjectId(session.user.id),
    status: "actif",
  });

  return NextResponse.json({ ok: true });
}
