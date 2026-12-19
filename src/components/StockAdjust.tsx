"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function StockAdjust({ products }: { products: { id: string; name: string; sku: string; stock: number }[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setOk("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/stock", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: fd.get("productId"), delta: Number(fd.get("delta")), reason: fd.get("reason") || "" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Ajustement impossible."); return; }
    setOk("Stock mis à jour ✓"); router.refresh();
  }
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:grid-cols-2">
      <div><label className="label" htmlFor="productId">Pièce</label>
        <select id="productId" name="productId" required className="field">
          <option value="">Choisir…</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku}) — stock {p.stock}</option>)}
        </select></div>
      <div><label className="label" htmlFor="delta">Quantité (+ entrée, − sortie atelier)</label>
        <input id="delta" name="delta" type="number" required className="field" placeholder="Ex. 5 ou -1" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="reason">Motif</label>
        <input id="reason" name="reason" className="field" placeholder="Arrivage, vente atelier, inventaire…" /></div>
      {error && <p className="rounded-xl bg-red-500/10 p-3 text-red-300 sm:col-span-2">{error}</p>}
      {ok && <p className="rounded-xl bg-emerald-500/10 p-3 text-emerald-300 sm:col-span-2">{ok}</p>}
      <button className="btn-gold sm:col-span-2">Enregistrer le mouvement</button>
    </form>
  );
}
