"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";

export function AddToCart({ product }: { product: { id: string; name: string; sku: string; slug: string; priceFcfa: number; stock: number } }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-zinc-300">Quantité
        <input type="number" min={1} max={product.stock} value={qty}
          onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
          className="field ml-2 w-20" />
      </label>
      <button disabled={product.stock <= 0}
        onClick={() => { add({ productId: product.id, name: product.name, sku: product.sku, slug: product.slug, priceFcfa: product.priceFcfa, stock: product.stock }, qty); setAdded(true); }}
        className="btn-gold">
        {product.stock > 0 ? "Ajouter au panier" : "Épuisé"}
      </button>
      {added && <a href="/panier" className="text-amber-300 underline">Voir le panier →</a>}
    </div>
  );
}
