import { cookies } from "next/headers";
import { checkAdminCredentials, createSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { apiError, loginSchema } from "@/lib/validation";

// Limitation simple des tentatives (par IP, en mémoire)
const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.until > now && entry.count >= 5)
    return apiError("Trop de tentatives. Réessayez dans quelques minutes.", 429);
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Identifiants invalides.", 422);
  if (!checkAdminCredentials(parsed.data.email, parsed.data.password)) {
    attempts.set(ip, { count: (entry?.until && entry.until > now ? entry.count : 0) + 1, until: now + 10 * 60 * 1000 });
    return apiError("E-mail ou mot de passe incorrect.", 401);
  }
  attempts.delete(ip);
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(parsed.data.email), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 12,
  });
  return Response.json({ ok: true });
}
