import { prisma } from "./prisma";
import { slugify } from "./format";
import type { z } from "zod";
import type { productSchema } from "./validation";

type ProductInput = z.infer<typeof productSchema>;

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base) || "piece";
  let i = 2;
  while (await prisma.product.findFirst({ where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) } })) {
    slug = `${slugify(base)}-${i++}`;
  }
  return slug;
}

export async function createProduct(data: ProductInput) {
  const slug = await uniqueSlug(data.name);
  return prisma.$transaction(async (tx) => {
    const p = await tx.product.create({
      data: {
        name: data.name, slug, sku: data.sku, description: data.description,
        priceFcfa: data.priceFcfa, condition: data.condition, stock: data.stock,
        lowStockAlert: data.lowStockAlert, status: data.status, categoryId: data.categoryId,
        images: { create: data.imageUrls.map((url, i) => ({ url, isMain: i === 0, sortOrder: i })) },
        compatibilities: { create: data.compatibilities.map((c) => ({
          modelId: c.modelId, yearFrom: c.yearFrom ?? null, yearTo: c.yearTo ?? null,
        })) },
      },
    });
    if (data.stock > 0) await tx.stockMovement.create({
      data: { productId: p.id, type: "ENTREE", quantity: data.stock, stockAfter: data.stock, reason: "Création du produit" },
    });
    return p;
  });
}

export async function updateProduct(id: string, data: ProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return null;
  const slug = existing.name === data.name ? existing.slug : await uniqueSlug(data.name, id);
  return prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productCompatibility.deleteMany({ where: { productId: id } });
    const p = await tx.product.update({
      where: { id },
      data: {
        name: data.name, slug, sku: data.sku, description: data.description,
        priceFcfa: data.priceFcfa, condition: data.condition,
        lowStockAlert: data.lowStockAlert, status: data.status, categoryId: data.categoryId,
        images: { create: data.imageUrls.map((url, i) => ({ url, isMain: i === 0, sortOrder: i })) },
        compatibilities: { create: data.compatibilities.map((c) => ({
          modelId: c.modelId, yearFrom: c.yearFrom ?? null, yearTo: c.yearTo ?? null,
        })) },
      },
    });
    // Le stock ne change que via l'ajustement dédié (historique), sauf écart explicite du formulaire
    if (data.stock !== existing.stock) {
      const delta = data.stock - existing.stock;
      await tx.product.update({ where: { id }, data: { stock: data.stock } });
      await tx.stockMovement.create({
        data: { productId: id, type: "AJUSTEMENT", quantity: delta, stockAfter: data.stock, reason: "Modification produit" },
      });
    }
    return p;
  });
}
