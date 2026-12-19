import { prisma } from "@/lib/prisma";
import { apiError, requestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Demande invalide : vérifiez vos informations.", 422);
  const d = parsed.data;
  try {
    const created = await prisma.customerRequest.create({
      data: {
        name: d.name, phone: d.phone, email: d.email || null,
        message: d.message, vehicle: d.vehicle || null, productId: d.productId || null,
      },
    });
    return Response.json({ id: created.id }, { status: 201 });
  } catch { return apiError("Envoi impossible pour le moment.", 503); }
}
