import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Authentification admin phase 1 : identifiants via variables d'environnement
 * (ADMIN_EMAIL / ADMIN_PASSWORD) + cookie de session signé HMAC (SESSION_SECRET).
 * La table User prépare de vrais comptes (vendeurs) en phase 2.
 */
export const SESSION_COOKIE = "gstore_admin_session";
const MAX_AGE = 60 * 60 * 12; // 12 h

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET manquant ou trop court.");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function checkAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL || "";
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  if (!expectedEmail || !expectedPassword) return false;
  const eq = (x: string, y: string) => {
    const a = Buffer.from(x); const b = Buffer.from(y);
    return a.length === b.length && timingSafeEqual(a, b);
  };
  return eq(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase()) && eq(password, expectedPassword);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function requireAdminApi(): Promise<boolean> {
  return isAdmin();
}
