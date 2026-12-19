import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProduct } from "@/lib/admin-products";
import { apiError, productSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const { id } = await params;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Produit invalide.", 422);
  try {
    const product = await updateProduct(id, parsed.data);
    if (!product) return apiError("Produit introuvable.", 404);
    return Response.json({ product });
  } catch (e) {
    if (e instanceof Error && e.message.includes("Unique constraint")) return apiError("Référence (SKU) déjà utilisée.", 409);
    return apiError("Modification impossible.", 503);
  }
}

/** Désactivation douce : le produit disparaît du catalogue sans casser l'historique des commandes. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const { id } = await params;
  try {
    await prisma.product.update({ where: { id }, data: { status: "INDISPONIBLE" } });
    return Response.json({ ok: true });
  } catch { return apiError("Produit introuvable.", 404); }
}
