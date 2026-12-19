import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { StockAdjust } from "@/components/StockAdjust";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminStockPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [products, movements] = await Promise.all([
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" }, take: 50,
      include: { product: { select: { name: true, sku: true } } },
    }),
  ]).catch((): [never[], never[]] => [[], []]);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-4 text-3xl font-extrabold">Stock</h1>
        <AdminNav />
        <StockAdjust products={products} />
      </div>
      <section>
        <h2 className="mb-3 text-xl font-bold">Historique des mouvements</h2>
        {movements.length === 0 ? <p className="text-zinc-400">Aucun mouvement.</p> : (
          <div className="overflow-x-auto rounded-2xl border border-zinc-800">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-zinc-900 text-zinc-400"><tr>
                <th className="p-3">Date</th><th className="p-3">Pièce</th><th className="p-3">Type</th>
                <th className="p-3">Quantité</th><th className="p-3">Stock après</th><th className="p-3">Motif</th>
              </tr></thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id} className="border-t border-zinc-800">
                    <td className="p-3">{m.createdAt.toLocaleString("fr-FR")}</td>
                    <td className="p-3">{m.product.name} ({m.product.sku})</td>
                    <td className="p-3">{m.type}</td>
                    <td className={`p-3 ${m.quantity > 0 ? "text-emerald-400" : "text-red-400"}`}>{m.quantity > 0 ? "+" : ""}{m.quantity}</td>
                    <td className="p-3">{m.stockAfter}</td>
                    <td className="p-3 text-zinc-400">{m.reason ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
