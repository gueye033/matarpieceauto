import { prisma } from "./prisma";

export async function productFormOptions() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.vehicleBrand.findMany({ include: { models: { orderBy: { name: "asc" } } }, orderBy: { name: "asc" } }),
  ]).catch((): [never[], never[]] => [[], []]);
  return {
    categories,
    models: brands.flatMap((b) => b.models.map((m) => ({ id: m.id, label: `${b.name} ${m.name}` }))),
  };
}
