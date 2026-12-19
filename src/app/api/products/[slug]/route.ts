import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";
import { apiError } from "@/lib/validation";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, include: productInclude }).catch(() => null);
  if (!product || product.status === "INDISPONIBLE") return apiError("Pièce introuvable.", 404);
  return Response.json({ product });
}
