"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Connexion impossible."); return; }
    router.push("/admin"); router.refresh();
  }
  return (
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="text-3xl font-extrabold">Administration</h1>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div><label className="label" htmlFor="email">E-mail admin</label><input id="email" name="email" type="email" required className="field" /></div>
        <div><label className="label" htmlFor="password">Mot de passe</label><input id="password" name="password" type="password" required className="field" /></div>
        {error && <p className="rounded-xl bg-red-500/10 p-3 text-red-300">{error}</p>}
        <button className="btn-gold w-full">Se connecter</button>
        <p className="text-sm text-zinc-500">Identifiants définis par les variables ADMIN_EMAIL et ADMIN_PASSWORD (voir README).</p>
      </form>
    </div>
  );
}
