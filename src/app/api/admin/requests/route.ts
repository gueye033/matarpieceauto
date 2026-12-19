import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/validation";

export async function GET() {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const requests = await prisma.customerRequest.findMany({
    orderBy: { createdAt: "desc" }, include: { product: { select: { name: true, sku: true } } },
  });
  return Response.json({ requests });
}

const schema = z.object({ id: z.string().min(1), status: z.enum(["NOUVELLE", "EN_COURS", "TRAITEE"]) });
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return apiError("Non autorisé.", 401);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Statut invalide.", 422);
  try {
    const request = await prisma.customerRequest.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
    return Response.json({ request });
  } catch { return apiError("Demande introuvable.", 404); }
}
