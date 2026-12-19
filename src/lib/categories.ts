export const CATEGORIES = [
  { slug: "moteur", label: "Moteur", image: "/images/moteur.jpg", tagline: "Alternateurs, boîtes, pièces moteur" },
  { slug: "freinage", label: "Freinage", image: "/images/freinage.jpg", tagline: "Plaquettes, disques, étriers" },
  { slug: "suspension", label: "Suspension", image: "/images/suspension.jpg", tagline: "Amortisseurs, bras, rotules" },
  { slug: "pneus-jantes", label: "Pneus et jantes", image: "/images/pneus-jantes.jpg", tagline: "Pneus et jantes toutes tailles" },
  { slug: "interieur", label: "Intérieur", image: "/images/interieur.jpg", tagline: "Phares, habitacle, équipements" },
] as const;

export function categoryImage(slugOrName?: string | null): string {
  const key = (slugOrName ?? "").toLowerCase();
  const found = CATEGORIES.find((c) => c.slug === key || c.label.toLowerCase() === key);
  return found?.image ?? "/images/hero.jpg";
}
