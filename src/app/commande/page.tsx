"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatFcfa } from "@/lib/format";

export default function CommandePage() {
  const { items, totalFcfa, clear } = useCart();
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setLoading(true);
    const fd = new FormData(e.currentTarget);
    const body = {
      customerName: fd.get("customerName"), customerPhone: fd.get("customerPhone"),
      customerEmail: fd.get("customerEmail") || "", city: fd.get("city"),
      address: fd.get("address") || "", deliveryMode: fd.get("deliveryMode"),
      note: fd.get("note") || "",
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    };
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Commande impossible.");
      setDone(data.reference); clear();
    } catch (err) { setError(err instanceof Error ? err.message : "Erreur inconnue."); }
    finally { setLoading(false); }
  }

  if (done) return (
    <div className="space-y-4 rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6">
      <h1 className="text-3xl font-extrabold">Commande enregistrée ✓</h1>
      <p>Référence : <strong>{done}</strong></p>
      <p className="text-zinc-300">Nous vous contacterons par WhatsApp ou téléphone pour confirmer la disponibilité, la livraison et le paiement. Aucun paiement en ligne n&apos;a été effectué.</p>
      <Link href="/catalogue" className="btn-gold inline-block">Continuer mes achats</Link>
    </div>
  );
  if (items.length === 0) return (
    <div className="space-y-4"><h1 className="text-3xl font-extrabold">Commande</h1>
      <p className="text-zinc-400">Votre panier est vide.</p>
      <Link href="/catalogue" className="btn-gold inline-block">Voir le catalogue</Link></div>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Commande</h1>
      <ul className="space-y-1 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm">
        {items.map((i) => <li key={i.productId} className="flex justify-between"><span>{i.name} × {i.quantity}</span><span>{formatFcfa(i.priceFcfa * i.quantity)}</span></li>)}
        <li className="flex justify-between border-t border-zinc-800 pt-2 font-bold"><span>Total</span><span className="text-amber-300">{formatFcfa(totalFcfa)}</span></li>
      </ul>
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="customerName">Nom complet *</label><input id="customerName" name="customerName" required className="field" /></div>
        <div><label className="label" htmlFor="customerPhone">Téléphone / WhatsApp *</label><input id="customerPhone" name="customerPhone" required className="field" placeholder="77 000 00 00" /></div>
        <div><label className="label" htmlFor="customerEmail">E-mail (optionnel)</label><input id="customerEmail" name="customerEmail" type="email" className="field" /></div>
        <div><label className="label" htmlFor="city">Ville *</label><input id="city" name="city" required className="field" placeholder="Dakar, Thiès…" /></div>
        <div><label className="label" htmlFor="deliveryMode">Mode de récupération</label>
          <select id="deliveryMode" name="deliveryMode" className="field"><option value="retrait">Retrait à l&apos;atelier</option><option value="livraison">Livraison</option></select></div>
        <div><label className="label" htmlFor="address">Adresse (si livraison)</label><input id="address" name="address" className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="note">Message (optionnel)</label><textarea id="note" name="note" rows={3} className="field" /></div>
        {error && <p className="rounded-xl bg-red-500/10 p-3 text-red-300 sm:col-span-2">{error}</p>}
        <button disabled={loading} className="btn-gold sm:col-span-2">{loading ? "Envoi…" : "Confirmer la commande"}</button>
        <p className="text-sm text-zinc-500 sm:col-span-2">Aucun paiement en ligne pour le moment : la commande est enregistrée « en attente » et confirmée par WhatsApp ou téléphone.</p>
      </form>
    </div>
  );
}
