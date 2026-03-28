import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { canManageHoraires } from "@/lib/permissions";
import { resolveDashboardScope } from "@/lib/permissions";
import Horaire from "@/models/Horaire";
import Filiere from "@/models/Filiere";
import { fichierRefSchema } from "@/lib/validators";

const bodySchema = z.object({
  filiereId: z.string().min(1),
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
  const filiereId = new mongoose.Types.ObjectId(parsed.data.filiereId);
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
