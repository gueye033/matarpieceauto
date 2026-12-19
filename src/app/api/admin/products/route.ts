import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";
import { createProduct } from "@/lib/admin-products";
import { apiError, productSchema } from "@/lib/validation";

export async function GET() {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const products = await prisma.product.findMany({ include: productInclude, orderBy: { createdAt: "desc" } });
  return Response.json({ products });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Produit invalide : " + parsed.error.issues.map((i) => i.path.join(".")).join(", "), 422);
  try {
    const product = await createProduct(parsed.data);
    return Response.json({ product }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message.includes("Unique constraint")) return apiError("Référence (SKU) déjà utilisée.", 409);
    return apiError("Création impossible.", 503);
  }
}
