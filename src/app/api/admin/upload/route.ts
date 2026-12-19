import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { apiError } from "@/lib/validation";

/**
 * Upload local (développement / serveur unique) dans public/uploads.
 * En production hébergée (disque éphémère), brancher un stockage cloud
 * (Cloudinary, S3, Supabase Storage) : voir README.
 */
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return apiError("Aucun fichier reçu.", 422);
  const ext = ALLOWED[file.type];
  if (!ext) return apiError("Format refusé : JPEG, PNG, WebP ou AVIF uniquement.", 422);
  if (file.size > MAX_BYTES) return apiError("Image trop lourde (5 Mo maximum).", 422);
  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/uploads/${name}` }, { status: 201 });
}
