import { prisma } from "./prisma";
import type { Prisma } from "@prisma/client";

export type ProductFilters = {
  q?: string; category?: string; brand?: string; model?: string;
  year?: number; condition?: "NEUF" | "OCCASION"; onlyAvailable?: boolean;
};

export const productInclude = {
  category: true,
  images: { orderBy: [{ isMain: "desc" as const }, { sortOrder: "asc" as const }] },
  compatibilities: { include: { model: { include: { brand: true } } } },
} satisfies Prisma.ProductInclude;

export async function listProducts(filters: ProductFilters) {
  const where: Prisma.ProductWhereInput = { status: { not: "INDISPONIBLE" } };
  if (filters.onlyAvailable) where.stock = { gt: 0 };
  if (filters.condition) where.condition = filters.condition;
  if (filters.category) where.category = { slug: filters.category };
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { sku: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.brand || filters.model || filters.year) {
    where.compatibilities = {
      some: {
        ...(filters.model ? { model: { slug: filters.model } } : {}),
        ...(filters.brand ? { model: { brand: { slug: filters.brand } } } : {}),
        ...(filters.year
          ? { AND: [{ OR: [{ yearFrom: null }, { yearFrom: { lte: filters.year } }] },
                    { OR: [{ yearTo: null }, { yearTo: { gte: filters.year } }] }] }
          : {}),
      },
    };
  }
  return prisma.product.findMany({ where, include: productInclude, orderBy: { createdAt: "desc" }, take: 200 });
}

export type ProductWithRelations = Awaited<ReturnType<typeof listProducts>>[number];
