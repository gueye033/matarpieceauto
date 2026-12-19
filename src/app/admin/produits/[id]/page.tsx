import { notFound, redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { ProductForm } from "@/components/ProductForm";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";
import { productFormOptions } from "@/lib/admin-form-data";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const [p, { categories, models }] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: productInclude }).catch(() => null),
    productFormOptions(),
  ]);
  if (!p) notFound();
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Modifier la pièce</h1>
      <AdminNav />
      <ProductForm
        initial={{
          id: p.id, name: p.name, sku: p.sku, description: p.description, priceFcfa: p.priceFcfa,
          condition: p.condition, stock: p.stock, lowStockAlert: p.lowStockAlert, status: p.status,
          categoryId: p.categoryId, imageUrls: p.images.map((i) => i.url),
          compatibilities: p.compatibilities.map((c) => ({ modelId: c.modelId, yearFrom: c.yearFrom, yearTo: c.yearTo })),
        }}
        categories={categories} models={models} />
    </div>
  );
}
