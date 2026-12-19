"use client";
import Link from "next/link";
import { formatFcfa } from "@/lib/format";
import { useCart } from "./CartProvider";

export type CardProduct = {
  id: string; name: string; slug: string; sku: string; priceFcfa: number;
  condition: "NEUF" | "OCCASION"; stock: number;
  category: { name: string };
  images: { url: string; alt: string }[];
  compatibilities: { model: { name: string; brand: { name: string } }; yearFrom: number | null; yearTo: number | null }[];
};

export function ProductCard({ product }: { product: CardProduct }) {
  const { add } = useCart();
  const img = product.images[0];
  const compat = product.compatibilities[0];
  return (
    <article className="overflow-hidden rounded-2xl border border-amber-200/10 bg-zinc-900/80 shadow-lg">
      <Link href={`/produit/${product.slug}`} className="block">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.url} alt={img.alt || product.name} className="h-44 w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-44 items-center justify-center bg-zinc-800 text-4xl text-amber-400/60" aria-hidden>⚙</div>
        )}
      </Link>
      <div className="space-y-2 p-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-semibold text-amber-300">{product.condition === "NEUF" ? "Neuf" : "Occasion"}</span>
          <span className="text-zinc-400">{product.category.name}</span>
          <span className={product.stock > 0 ? "ml-auto text-emerald-400" : "ml-auto text-red-400"}>
            {product.stock > 0 ? `En stock (${product.stock})` : "Épuisé"}
          </span>
        </div>
        <Link href={`/produit/${product.slug}`} className="block font-semibold leading-snug text-zinc-50 hover:text-amber-300">{product.name}</Link>
        {compat && <p className="text-sm text-zinc-400">{compat.model.brand.name} {compat.model.name}{compat.yearFrom ? ` ${compat.yearFrom}–${compat.yearTo ?? ""}` : ""}</p>}
        <p className="text-xs text-zinc-500">Réf. {product.sku}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-lg font-bold text-amber-300">{formatFcfa(product.priceFcfa)}</span>
          <button
            disabled={product.stock <= 0}
            onClick={() => add({ productId: product.id, name: product.name, sku: product.sku, slug: product.slug, priceFcfa: product.priceFcfa, stock: product.stock })}
            className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40">
            Ajouter
          </button>
        </div>
      </div>
    </article>
  );
}
