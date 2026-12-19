import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const products = await prisma.product.findMany({
    include: { category: true }, orderBy: { createdAt: "desc" },
  }).catch(() => []);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Produits</h1>
        <Link href="/admin/produits/nouveau" className="btn-gold">+ Nouvelle pièce</Link>
      </div>
      <AdminNav />
      {products.length === 0 ? <p className="text-zinc-400">Aucun produit. Créez la première pièce.</p> : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400"><tr>
              <th className="p-3">Pièce</th><th className="p-3">Réf.</th><th className="p-3">Catégorie</th>
              <th className="p-3">État</th><th className="p-3">Prix</th><th className="p-3">Stock</th>
              <th className="p-3">Statut</th><th className="p-3"></th>
            </tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-zinc-800">
                  <td className="p-3 font-medium">{p.name}</td><td className="p-3">{p.sku}</td>
                  <td className="p-3">{p.category.name}</td>
                  <td className="p-3">{p.condition === "NEUF" ? "Neuf" : "Occasion"}</td>
                  <td className="p-3">{formatFcfa(p.priceFcfa)}</td>
                  <td className={`p-3 ${p.stock === 0 ? "text-red-400" : p.stock <= p.lowStockAlert ? "text-amber-300" : ""}`}>{p.stock}</td>
                  <td className="p-3">{p.status}</td>
                  <td className="space-x-3 p-3 whitespace-nowrap">
                    <Link href={`/admin/produits/${p.id}`} className="text-amber-300 underline">Modifier</Link>
                    {p.status !== "INDISPONIBLE" && <DeleteProductButton id={p.id} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
