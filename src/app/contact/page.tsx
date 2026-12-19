"use client";
import { useState } from "react";

export default function ContactPage() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/requests", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email") || "",
        vehicle: fd.get("vehicle") || "", message: fd.get("message"),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Envoi impossible."); return; }
    setDone(true);
  }
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-extrabold">Demande de renseignements</h1>
      <p className="text-zinc-300">Vous cherchez une pièce précise ? Décrivez-la avec votre véhicule (marque, modèle, année, motorisation), on vous répond par téléphone ou WhatsApp.</p>
      {done ? <p className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">Demande envoyée ✓ Nous revenons vers vous rapidement.</p> : (
        <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Nom *</label><input id="name" name="name" required className="field" /></div>
          <div><label className="label" htmlFor="phone">Téléphone / WhatsApp *</label><input id="phone" name="phone" required className="field" /></div>
          <div><label className="label" htmlFor="email">E-mail (optionnel)</label><input id="email" name="email" type="email" className="field" /></div>
          <div><label className="label" htmlFor="vehicle">Votre véhicule</label><input id="vehicle" name="vehicle" className="field" placeholder="Toyota Corolla 2016 essence" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="message">Pièce recherchée *</label><textarea id="message" name="message" required rows={4} className="field" placeholder="Nom de la pièce, référence si connue…" /></div>
          {error && <p className="rounded-xl bg-red-500/10 p-3 text-red-300 sm:col-span-2">{error}</p>}
          <button className="btn-gold sm:col-span-2">Envoyer la demande</button>
        </form>
      )}
    </div>
  );
}
