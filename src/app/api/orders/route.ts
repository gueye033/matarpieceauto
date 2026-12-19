import { prisma } from "@/lib/prisma";
import { apiError, orderSchema } from "@/lib/validation";
import { assertStockAvailable, computeTotalFcfa, InsufficientStockError, mergeLines, statusFromStock } from "@/lib/stock";

/**
 * Création de commande : stock revérifié et décrémenté en transaction
 * (verrouillage des lignes produits), refus si stock insuffisant.
 * Aucun paiement en ligne en phase 1 : statut EN_ATTENTE, confirmation
 * par WhatsApp/téléphone. Le modèle Payment est prêt pour Wave.
 */
export async function POST(req: Request) {
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Commande invalide : vérifiez vos informations.", 422);
  const data = parsed.data;
  const lines = mergeLines(data.items);
  try {
    const order = await prisma.$transaction(async (tx) => {
      // Verrouille les lignes produits pour éviter les ventes simultanées de la même pièce
      const ids = lines.map((l) => l.productId);
      await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ANY(${ids}::text[]) FOR UPDATE`;
      const products = await tx.product.findMany({ where: { id: { in: ids } } });
      const byId = new Map(products.map((p) => [p.id, p]));
      for (const p of products) {
        if (p.status === "INDISPONIBLE") throw new Error(`Pièce indisponible : ${p.name}`);
      }
      assertStockAvailable(lines, new Map(products.map((p) => [p.id, p.stock])));
      const totalFcfa = computeTotalFcfa(lines.map((l) => ({
        unitPriceFcfa: byId.get(l.productId)!.priceFcfa, quantity: l.quantity,
      })));
      const reference = `MP-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const created = await tx.order.create({
        data: {
          reference,
          customerName: data.customerName, customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || null, city: data.city,
          address: data.address || null, deliveryMode: data.deliveryMode,
          note: data.note || null, totalFcfa, status: "EN_ATTENTE",
          items: { create: lines.map((l) => {
            const p = byId.get(l.productId)!;
            return { productId: p.id, productName: p.name, sku: p.sku, unitPriceFcfa: p.priceFcfa, quantity: l.quantity };
          }) },
          payments: { create: { provider: "a_la_confirmation", status: "EN_ATTENTE", amountFcfa: totalFcfa } },
        },
      });
      for (const l of lines) {
        const p = byId.get(l.productId)!;
        const stockAfter = p.stock - l.quantity;
        await tx.product.update({ where: { id: p.id }, data: { stock: stockAfter, status: statusFromStock(stockAfter) } });
        await tx.stockMovement.create({
          data: { productId: p.id, type: "VENTE", quantity: -l.quantity, stockAfter, orderId: created.id, reason: `Commande ${reference}` },
        });
      }
      return created;
    });
    return Response.json({ reference: order.reference, status: order.status, totalFcfa: order.totalFcfa }, { status: 201 });
  } catch (err) {
    if (err instanceof InsufficientStockError)
      return apiError("Stock insuffisant pour une des pièces. Ajustez votre panier ou contactez-nous sur WhatsApp.", 409);
    if (err instanceof Error && err.message.startsWith("Pièce indisponible")) return apiError(err.message, 409);
    return apiError("Commande impossible pour le moment. Réessayez ou contactez-nous sur WhatsApp.", 503);
  }
}
