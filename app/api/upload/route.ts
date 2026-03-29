import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { put } from "@vercel/blob";
import { requireAuth } from "@/lib/api/route-helpers";

export const runtime = "nodejs";

const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const EXT: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Fichier trop volumineux (max 12 Mo)" }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Type non autorisé (PDF ou image)" },
      { status: 400 }
    );
  }

  const ext =
    EXT[file.type] ??
    (file.name.includes(".") ? `.${file.name.split(".").pop()?.toLowerCase()}` : "");

  if (!ext || ext.length > 8) {
    return NextResponse.json({ error: "Extension invalide" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const name = `${randomUUID()}${ext}`;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  if (blobToken) {
    try {
      const key = `uniluk-uploads/${name}`;
      const blob = await put(key, buffer, {
        access: "public",
        contentType: file.type || "application/octet-stream",
      });
      return NextResponse.json({ url: blob.url });
    } catch (e) {
      console.error("[upload] Vercel Blob:", e);
      return NextResponse.json(
        { error: "Échec du stockage distant (vérifiez BLOB_READ_WRITE_TOKEN)." },
        { status: 502 }
      );
    }
  }

  const dir = join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, name), buffer);

  return NextResponse.json({ url: `/uploads/${name}` });
}
