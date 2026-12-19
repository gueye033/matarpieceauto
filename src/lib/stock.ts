/** Logique stock/commande pure, testée unitairement (tests/stock.test.ts). */

export type OrderLine = { productId: string; quantity: number };

export class InsufficientStockError extends Error {
  constructor(public productId: string, public available: number, public requested: number) {
    super(`Stock insuffisant pour le produit ${productId} : ${available} disponible(s), ${requested} demandé(s).`);
    this.name = "InsufficientStockError";
  }
}

/** Fusionne les lignes en double d'un même produit. */
export function mergeLines(lines: OrderLine[]): OrderLine[] {
  const map = new Map<string, number>();
  for (const l of lines) {
    if (!Number.isInteger(l.quantity) || l.quantity <= 0) throw new Error("Quantité invalide.");
    map.set(l.productId, (map.get(l.productId) ?? 0) + l.quantity);
  }
  return [...map.entries()].map(([productId, quantity]) => ({ productId, quantity }));
}

/** Vérifie que chaque ligne peut être servie ; lève InsufficientStockError sinon. */
export function assertStockAvailable(
  lines: OrderLine[],
  stockByProduct: Map<string, number>,
): void {
  for (const l of lines) {
    const available = stockByProduct.get(l.productId);
    if (available === undefined) throw new Error(`Produit introuvable : ${l.productId}`);
    if (available < l.quantity) throw new InsufficientStockError(l.productId, available, l.quantity);
  }
}

export function computeTotalFcfa(lines: { unitPriceFcfa: number; quantity: number }[]): number {
  return lines.reduce((sum, l) => sum + l.unitPriceFcfa * l.quantity, 0);
}

export function statusFromStock(stock: number): "DISPONIBLE" | "EPUISE" {
  return stock > 0 ? "DISPONIBLE" : "EPUISE";
}

export function isLowStock(stock: number, threshold: number): boolean {
  return stock > 0 && stock <= threshold;
}
