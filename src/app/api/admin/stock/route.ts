import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusFromStock } from "@/lib/stock";
import { apiError, stockAdjustSchema } from "@/lib/validation";

/** Ajustement de stock (entrée atelier, sortie, inventaire) avec historique. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const parsed = stockAdjustSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Ajustement invalide.", 422);
  const { productId, delta, reason } = parsed.data;
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${productId} FOR UPDATE`;
      const p = await tx.product.findUnique({ where: { id: productId } });
      if (!p) throw new Error("not-found");
      const stockAfter = p.stock + delta;
      if (stockAfter < 0) throw new Error("negative");
      await tx.product.update({
        where: { id: productId },
        data: { stock: stockAfter, ...(p.status !== "INDISPONIBLE" ? { status: statusFromStock(stockAfter) } : {}) },
      });
      return tx.stockMovement.create({
        data: {
          productId, quantity: delta, stockAfter,
          type: delta > 0 ? "ENTREE" : "SORTIE", reason: reason || null,
        },
      });
    });
    return Response.json({ movement: result }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "not-found") return apiError("Produit introuvable.", 404);
    if (e instanceof Error && e.message === "negative") return apiError("Le stock ne peut pas devenir négatif.", 409);
    return apiError("Ajustement impossible.", 503);
  }
}
