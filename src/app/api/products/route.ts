import { listProducts } from "@/lib/products";
import { apiError } from "@/lib/validation";

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  try {
    const products = await listProducts({
      q: u.get("q") || undefined,
      category: u.get("categorie") || undefined,
      brand: u.get("marque") || undefined,
      model: u.get("modele") || undefined,
      year: u.get("annee") ? Number(u.get("annee")) : undefined,
      condition: u.get("etat") === "NEUF" || u.get("etat") === "OCCASION" ? (u.get("etat") as "NEUF" | "OCCASION") : undefined,
      onlyAvailable: u.get("disponible") === "1",
    });
    return Response.json({ products });
  } catch { return apiError("Base de données indisponible.", 503); }
}
