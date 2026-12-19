import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/format";
import { isLowStock } from "@/lib/stock";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [products, orders, requests] = await Promise.all([
    prisma.product.findMany(),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.customerRequest.count({ where: { status: "NOUVELLE" } }),
  ]).catch((): [never[], never[], number] => [[], [], 0]);
  const revenue = await prisma.order.aggregate({
    where: { status: { in: ["CONFIRMEE", "PREPAREE", "LIVREE"] } }, _sum: { totalFcfa: true },
  }).catch(() => ({ _sum: { totalFcfa: null } }));
  const low = products.filter((p) => isLowStock(p.stock, p.lowStockAlert));
  const out = products.filter((p) => p.stock === 0 && p.status !== "INDISPONIBLE");
  const stats: [string, string][] = [
    ["Produits", String(products.length)],
    ["Commandes récentes", String(orders.length)],
    ["Demandes nouvelles", String(requests)],
    ["Chiffre d'affaires confirmé", formatFcfa(revenue._sum.totalFcfa ?? 0)],
    ["Stock faible", String(low.length)],
    ["Épuisés", String(out.length)],
  ];
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Tableau de bord</h1>
      <AdminNav />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <p className="text-sm text-zinc-400">{label}</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{value}</p>
          </div>
        ))}
      </div>
      {(low.length > 0 || out.length > 0) && (
        <section className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <h2 className="font-bold text-amber-300">Alertes stock</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {out.map((p) => <li key={p.id}>Épuisé : {p.name} ({p.sku})</li>)}
            {low.map((p) => <li key={p.id}>Stock faible : {p.name} ({p.sku}) — reste {p.stock}</li>)}
          </ul>
        </section>
      )}
      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Dernières commandes</h2>
        {orders.length === 0 ? <p className="text-zinc-400">Aucune commande pour le moment.</p> : (
          <ul className="space-y-2">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-sm">
                <span>{o.reference} · {o.customerName} · {o.city}</span>
                <span>{formatFcfa(o.totalFcfa)} · <strong className="text-amber-300">{o.status}</strong></span>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/commandes" className="mt-3 inline-block text-amber-300 underline">Toutes les commandes →</Link>
      </section>
    </div>
  );
}
