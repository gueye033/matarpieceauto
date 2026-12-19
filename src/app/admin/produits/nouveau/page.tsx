import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { ProductForm } from "@/components/ProductForm";
import { isAdmin } from "@/lib/auth";
import { productFormOptions } from "@/lib/admin-form-data";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const { categories, models } = await productFormOptions();
  return (
    <div>
      <h1 className="mb-4 text-3xl font-extrabold">Nouvelle pièce</h1>
      <AdminNav />
      <ProductForm
        initial={{ name: "", sku: "", description: "", priceFcfa: 0, condition: "NEUF", stock: 1, lowStockAlert: 2, status: "DISPONIBLE", categoryId: "", imageUrls: [], compatibilities: [] }}
        categories={categories} models={models} />
    </div>
  );
}
