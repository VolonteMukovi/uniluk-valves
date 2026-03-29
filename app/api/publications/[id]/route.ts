import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { resolveDashboardScope } from "@/lib/permissions";
import { canModifyPublication } from "@/lib/access";
import Publication from "@/models/Publication";
import Filiere from "@/models/Filiere";
import Categorie from "@/models/Categorie";

const imageRef = z.union([
  z.string().url(),
  z.string().refine((s) => s.startsWith("/uploads/"), "upload"),
]);

const patchSchema = z.object({
  titre: z.string().min(2).optional(),
  description: z.string().optional(),
  filiereId: z.string().optional().nullable(),
  categorieId: z.string().optional().nullable(),
  status: z.enum(["actif", "archiver"]).optional(),
  images: z.array(imageRef).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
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

  const pub = await Publication.findById(id).lean();
  if (!pub) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  const pubAccess = {
    type: pub.type as "communication" | "scientifique",
    filiereId: pub.filiereId as mongoose.Types.ObjectId | null,
    auteurId: pub.auteurId as mongoose.Types.ObjectId,
  };

  if (!(await canModifyPublication(session, pubAccess))) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.titre !== undefined) update.titre = parsed.data.titre;
  if (parsed.data.description !== undefined) update.description = parsed.data.description;
  if (parsed.data.status !== undefined) update.status = parsed.data.status;
  if (parsed.data.images !== undefined) update.images = parsed.data.images;

  if (parsed.data.categorieId !== undefined) {
    if (parsed.data.categorieId === null || parsed.data.categorieId === "") {
      update.categorieId = null;
    } else {
      const cid = new mongoose.Types.ObjectId(parsed.data.categorieId);
      const c = await Categorie.findById(cid).lean();
      if (!c) return NextResponse.json({ error: "Catégorie introuvable" }, { status: 404 });
      update.categorieId = cid;
    }
  }

  if (session.user.role !== "secretaire" && parsed.data.filiereId !== undefined) {
    if (parsed.data.filiereId === null || parsed.data.filiereId === "") {
      if (pub.type === "communication" && session.user.role !== "admin") {
        return NextResponse.json(
          { error: "Seul l’admin peut rendre une communication générale." },
          { status: 403 }
        );
      }
      update.filiereId = null;
    } else {
      const fid = new mongoose.Types.ObjectId(parsed.data.filiereId);
      const f = await Filiere.findById(fid).lean();
      if (!f) return NextResponse.json({ error: "Filière introuvable" }, { status: 404 });
      const scope = await resolveDashboardScope(session);
      if (scope !== "all" && !scope.some((x) => x.equals(fid))) {
        return NextResponse.json({ error: "Filière hors périmètre" }, { status: 403 });
      }
      update.filiereId = fid;
    }
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Aucun changement" }, { status: 400 });
  }

  await Publication.findByIdAndUpdate(id, update);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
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

  const pub = await Publication.findById(id).lean();
  if (!pub) {
    return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  }

  const pubAccess = {
    type: pub.type as "communication" | "scientifique",
    filiereId: pub.filiereId as mongoose.Types.ObjectId | null,
    auteurId: pub.auteurId as mongoose.Types.ObjectId,
  };

  if (!(await canModifyPublication(session, pubAccess))) {
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  }

  await Publication.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
