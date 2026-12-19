"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminNav() {
  const router = useRouter();
  return (
    <nav className="mb-6 flex flex-wrap gap-2 text-sm">
      {[["/admin", "Tableau de bord"], ["/admin/produits", "Produits"], ["/admin/stock", "Stock"],
        ["/admin/commandes", "Commandes"], ["/admin/demandes", "Demandes"]].map(([href, label]) => (
        <Link key={href} href={href} className="rounded-full border border-zinc-700 px-4 py-1.5 hover:border-amber-400 hover:text-amber-300">{label}</Link>
      ))}
      <button onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }}
        className="ml-auto rounded-full border border-red-500/40 px-4 py-1.5 text-red-300 hover:bg-red-500/10">Déconnexion</button>
    </nav>
  );
}
