import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { OrderStatusSelect } from "@/components/StatusSelect";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" }, include: { items: true, payments: true },
  }).catch(() => []);
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Commandes</h1>
      <AdminNav />
      {orders.length === 0 ? <p className="text-zinc-400">Aucune commande.</p> : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{o.reference} · {formatFcfa(o.totalFcfa)}</p>
                  <p className="text-sm text-zinc-400">{o.createdAt.toLocaleString("fr-FR")} · {o.deliveryMode === "livraison" ? "Livraison" : "Retrait atelier"}</p>
                </div>
                <OrderStatusSelect id={o.id} status={o.status} />
              </div>
              <p className="mt-3 text-sm">
                {o.customerName} · <a className="text-amber-300 underline" href={`tel:${o.customerPhone}`}>{o.customerPhone}</a>
                {o.customerEmail ? ` · ${o.customerEmail}` : ""} · {o.city}{o.address ? `, ${o.address}` : ""}
              </p>
              <ul className="mt-2 space-y-1 text-sm text-zinc-300">
                {o.items.map((i) => <li key={i.id}>• {i.productName} ({i.sku}) × {i.quantity} — {formatFcfa(i.unitPriceFcfa * i.quantity)}</li>)}
              </ul>
              {o.note && <p className="mt-2 text-sm text-zinc-400">Note : {o.note}</p>}
              <p className="mt-2 text-xs text-zinc-500">
                Paiement : {o.payments.map((p) => `${p.provider} / ${p.status}`).join(", ") || "—"} (aucun paiement en ligne en phase 1)
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
