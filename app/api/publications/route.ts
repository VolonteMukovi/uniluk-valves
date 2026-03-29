import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  canManageCommunications,
  canPublishScientifique,
  resolveDashboardScope,
} from "@/lib/permissions";
import { loadPublishingFiliereIdForSecretaire } from "@/lib/secretaire-filiere";
import Publication from "@/models/Publication";
import Filiere from "@/models/Filiere";
import Categorie from "@/models/Categorie";

const bodySchema = z.object({
  titre: z.string().min(2),
  description: z.string().optional(),
  type: z.enum(["communication", "scientifique"]),
  filiereId: z.string().optional().nullable(),
  categorieId: z.string().optional().nullable(),
  images: z
    .array(
      z.union([
        z.string().url(),
        z.string().refine((s) => s.startsWith("/uploads/"), "Chemin upload"),
      ])
    )
    .optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const { type } = parsed.data;
  if (type === "communication" && !canManageCommunications(session)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }
  if (type === "scientifique" && !canPublishScientifique(session)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ error: "Base de données indisponible" }, { status: 503 });
  }

  let filiereId: mongoose.Types.ObjectId | null = null;

  if (session.user.role === "secretaire") {
    const sec = await loadPublishingFiliereIdForSecretaire(session.user.id);
    if (!sec.ok) {
      return NextResponse.json({ error: sec.error }, { status: sec.status });
    }
    filiereId = sec.filiereId;
  } else if (parsed.data.filiereId) {
    filiereId = new mongoose.Types.ObjectId(parsed.data.filiereId);
    const f = await Filiere.findById(filiereId).lean();
    if (!f) {
      return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
    }
    const scope = await resolveDashboardScope(session);
    if (scope !== "all" && !scope.some((id) => id.equals(filiereId!))) {
      return NextResponse.json({ error: "Filière hors périmètre" }, { status: 403 });
    }
  } else if (type === "communication" && session.user.role !== "admin") {
    return NextResponse.json(
      { error: "Choisissez une filière pour cette communication." },
      { status: 400 }
    );
  }

  let categorieId: mongoose.Types.ObjectId | null = null;
  if (parsed.data.categorieId) {
    categorieId = new mongoose.Types.ObjectId(parsed.data.categorieId);
    const cat = await Categorie.findById(categorieId).lean();
    if (!cat) {
      return NextResponse.json({ error: "Catégorie introuvable" }, { status: 404 });
    }
  }

  await Publication.create({
    titre: parsed.data.titre,
    description: parsed.data.description ?? "",
    images: parsed.data.images ?? [],
    type,
    categorieId,
    auteurId: new mongoose.Types.ObjectId(session.user.id),
    filiereId,
    status: "actif",
  });

  return NextResponse.json({ ok: true });
}
