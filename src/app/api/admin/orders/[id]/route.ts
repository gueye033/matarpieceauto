import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusFromStock } from "@/lib/stock";
import { apiError } from "@/lib/validation";

const schema = z.object({ status: z.enum(["EN_ATTENTE", "CONFIRMEE", "PREPAREE", "LIVREE", "ANNULEE"]) });

/** Changement de statut ; l'annulation remet le stock et trace les mouvements. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Statut invalide.", 422);
  try {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!existing) throw new Error("not-found");
      if (parsed.data.status === "ANNULEE" && existing.status !== "ANNULEE") {
        for (const item of existing.items) {
          const p = await tx.product.findUnique({ where: { id: item.productId } });
          if (!p) continue;
          const stockAfter = p.stock + item.quantity;
          await tx.product.update({
            where: { id: p.id },
            data: { stock: stockAfter, ...(p.status !== "INDISPONIBLE" ? { status: statusFromStock(stockAfter) } : {}) },
          });
          await tx.stockMovement.create({
            data: { productId: p.id, type: "RETOUR", quantity: item.quantity, stockAfter, orderId: id, reason: `Annulation commande ${existing.reference}` },
          });
        }
      }
      return tx.order.update({ where: { id }, data: { status: parsed.data.status } });
    });
    return Response.json({ order });
  } catch (e) {
    if (e instanceof Error && e.message === "not-found") return apiError("Commande introuvable.", 404);
    return apiError("Modification impossible.", 503);
  }
}
