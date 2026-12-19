import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/validation";

export async function GET() {
  try {
    const brands = await prisma.vehicleBrand.findMany({
      orderBy: { name: "asc" }, include: { models: { orderBy: { name: "asc" } } },
    });
    return Response.json({ brands });
  } catch { return apiError("Base de données indisponible.", 503); }
}
