export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Matar Pièces Auto";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString("fr-FR").replace(/ /g, " ")} FCFA`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
