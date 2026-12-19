/**
 * Numéro WhatsApp professionnel sénégalais confirmé : +221 77 949 35 08.
 * Configurable via NEXT_PUBLIC_WHATSAPP_NUMBER (format international sans +) ;
 * variable vide = bouton WhatsApp masqué.
 */
export function whatsappNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const n = (raw === undefined ? "221779493508" : raw).replace(/\D/g, "");
  return n.length >= 9 ? n : null;
}

export function whatsappLink(message: string): string | null {
  const n = whatsappNumber();
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export function productWhatsappMessage(p: { name: string; sku: string; priceFcfa: number; slug: string }): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return `Bonjour, je suis intéressé par cette pièce : ${p.name} (réf. ${p.sku}) à ${p.priceFcfa.toLocaleString("fr-FR")} FCFA.${site ? ` ${site}/produit/${p.slug}` : ""} Est-elle toujours disponible ?`;
}
