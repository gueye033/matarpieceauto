import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { RequestStatusSelect } from "@/components/StatusSelect";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const requests = await prisma.customerRequest.findMany({
    orderBy: { createdAt: "desc" }, include: { product: { select: { name: true, sku: true } } },
  }).catch(() => []);
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Demandes clients</h1>
      <AdminNav />
      {requests.length === 0 ? <p className="text-zinc-400">Aucune demande.</p> : (
        <ul className="space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold">{r.name} · <a className="text-amber-300 underline" href={`tel:${r.phone}`}>{r.phone}</a></p>
                <RequestStatusSelect id={r.id} status={r.status} />
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                {r.createdAt.toLocaleString("fr-FR")}{r.vehicle ? ` · Véhicule : ${r.vehicle}` : ""}
                {r.product ? ` · Pièce : ${r.product.name} (${r.product.sku})` : ""}{r.email ? ` · ${r.email}` : ""}
              </p>
              <p className="mt-2 whitespace-pre-line text-zinc-200">{r.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
