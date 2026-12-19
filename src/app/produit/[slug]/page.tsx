import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard } from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";
import { formatFcfa, SITE_URL } from "@/lib/format";
import { productWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import { categoryImage } from "@/lib/categories";

export const dynamic = "force-dynamic";

async function getProduct(slug: string) {
  return prisma.product.findUnique({ where: { slug }, include: productInclude }).catch(() => null);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Pièce introuvable" };
  return {
    title: `${p.name} — ${formatFcfa(p.priceFcfa)}`,
    description: p.description.slice(0, 160) || `${p.name}, pièce ${p.condition === "NEUF" ? "neuve" : "d'occasion"} au Sénégal.`,
    alternates: { canonical: `/produit/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p || p.status === "INDISPONIBLE") notFound();
  const similar = await prisma.product.findMany({
    where: { categoryId: p.categoryId, id: { not: p.id }, status: { not: "INDISPONIBLE" } },
    include: productInclude, take: 3,
  }).catch(() => []);
  const wa = whatsappLink(productWhatsappMessage(p));
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku,
    description: p.description, image: p.images.map((i) => i.url),
    offers: {
      "@type": "Offer", priceCurrency: "XOF", price: p.priceFcfa,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/produit/${p.slug}`,
    },
  };
  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          {p.images.length > 0 ? p.images.map((img) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={img.id} src={img.url} alt={img.alt || p.name} className="w-full rounded-3xl object-cover" />
          )) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={categoryImage(p.category.slug)} alt={p.name} className="h-80 w-full rounded-3xl object-cover" />
          )}
        </div>
        <div className="space-y-4">
          <p className="text-sm text-zinc-400">{p.category.name} · Réf. {p.sku}</p>
          <h1 className="text-3xl font-extrabold">{p.name}</h1>
          <p className="text-3xl font-bold text-amber-300">{formatFcfa(p.priceFcfa)}</p>
          <p>
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-sm font-semibold text-amber-300">{p.condition === "NEUF" ? "Neuf" : "Occasion"}</span>
            <span className={p.stock > 0 ? "ml-3 text-emerald-400" : "ml-3 text-red-400"}>
              {p.stock > 0 ? `En stock : ${p.stock}` : "Épuisé"}
            </span>
          </p>
          {p.description && <p className="whitespace-pre-line text-zinc-300">{p.description}</p>}
          {p.compatibilities.length > 0 && (
            <div>
              <h2 className="mb-2 font-bold">Véhicules compatibles</h2>
              <ul className="space-y-1 text-zinc-300">
                {p.compatibilities.map((c) => (
                  <li key={c.id}>• {c.model.brand.name} {c.model.name}{c.yearFrom ? ` (${c.yearFrom}–${c.yearTo ?? "…"})` : ""}</li>
                ))}
              </ul>
            </div>
          )}
          <AddToCart product={p} />
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer"
              className="inline-block rounded-full bg-emerald-500 px-5 py-2.5 font-semibold text-white hover:bg-emerald-400">
              Demander sur WhatsApp
            </a>
          )}
          <p className="text-sm text-zinc-500">Commande confirmée par WhatsApp ou téléphone. Aucun paiement en ligne pour le moment.</p>
        </div>
      </div>
      {similar.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-bold">Pièces similaires</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => <ProductCard key={s.id} product={s} />)}
          </div>
        </section>
      )}
    </div>
  );
}
