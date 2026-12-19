import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = [
    { url: SITE_URL, changeFrequency: "daily" as const, priority: 1 },
    { url: `${SITE_URL}/catalogue`, changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${SITE_URL}/a-propos`, changeFrequency: "monthly" as const, priority: 0.5 },
  ];
  const products = await prisma.product.findMany({
    where: { status: { not: "INDISPONIBLE" } }, select: { slug: true, updatedAt: true },
  }).catch(() => []);
  return [...base, ...products.map((p) => ({
    url: `${SITE_URL}/produit/${p.slug}`, lastModified: p.updatedAt,
    changeFrequency: "weekly" as const, priority: 0.8,
  }))];
}
