import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/validation";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" }, include: { _count: { select: { products: true } } },
    });
    return Response.json({ categories });
  } catch { return apiError("Base de données indisponible.", 503); }
}
