"use client";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatFcfa } from "@/lib/format";

export default function PanierPage() {
  const { items, setQuantity, remove, totalFcfa } = useCart();
  if (items.length === 0) return (
    <div className="space-y-4"><h1 className="text-3xl font-extrabold">Panier</h1>
      <p className="text-zinc-400">Votre panier est vide.</p>
      <Link href="/catalogue" className="btn-gold inline-block">Voir le catalogue</Link></div>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Panier</h1>
      <ul className="divide-y divide-zinc-800 rounded-2xl border border-zinc-800 bg-zinc-900/60">
        {items.map((i) => (
          <li key={i.productId} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-48 flex-1">
              <Link href={`/produit/${i.slug}`} className="font-semibold hover:text-amber-300">{i.name}</Link>
              <p className="text-sm text-zinc-400">Réf. {i.sku} · {formatFcfa(i.priceFcfa)}</p>
            </div>
            <input type="number" min={1} max={i.stock} value={i.quantity} aria-label="Quantité"
              onChange={(e) => setQuantity(i.productId, Number(e.target.value) || 1)} className="field w-20" />
            <span className="w-32 text-right font-bold text-amber-300">{formatFcfa(i.priceFcfa * i.quantity)}</span>
            <button onClick={() => remove(i.productId)} className="text-red-400 hover:underline">Retirer</button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xl">Total : <strong className="text-amber-300">{formatFcfa(totalFcfa)}</strong></p>
        <Link href="/commande" className="btn-gold">Passer la commande</Link>
      </div>
      <p className="text-sm text-zinc-500">Le stock et les prix sont revérifiés côté serveur à la commande. Confirmation par WhatsApp ou téléphone, aucun paiement en ligne pour le moment.</p>
    </div>
  );
}
