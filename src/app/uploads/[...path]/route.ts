import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

// Sert les fichiers déposés dans public/uploads à l'exécution
// (photos ajoutées par l'admin ou écrites par le seed), que le serveur
// standalone ne sert pas depuis le dossier public figé au build.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: parts } = await params;
  const clean = parts.filter((p) => p && p !== "." && p !== "..");
  const file = path.join(process.cwd(), "public", "uploads", ...clean);
  const base = path.join(process.cwd(), "public", "uploads");
  if (!file.startsWith(base + path.sep)) {
    return new Response("Introuvable", { status: 404 });
  }
  try {
    const data = await readFile(file);
    const type = TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
