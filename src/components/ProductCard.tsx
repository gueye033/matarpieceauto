"use client";
import Link from "next/link";
import { formatFcfa } from "@/lib/format";
import { categoryImage } from "@/lib/categories";
import { useCart } from "./CartProvider";

export type CardProduct = {
  id: string; name: string; slug: string; sku: string; priceFcfa: number;
  condition: "NEUF" | "OCCASION"; stock: number;
  category: { name: string; slug?: string };
  images: { url: string; alt: string }[];
  compatibilities: { model: { name: string; brand: { name: string } }; yearFrom: number | null; yearTo: number | null }[];
};

export function ProductCard({ product }: { product: CardProduct }) {
  const { add } = useCart();
  const img = product.images[0];
  const src = img?.url || categoryImage(product.category.slug ?? product.category.name);
  const compat = product.compatibilities[0];
  const low = product.stock > 0 && product.stock <= 2;
  return (
    <article className="group overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/80 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)] transition duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-[0_24px_60px_-18px_rgba(245,158,11,0.35)]">
      <Link href={`/produit/${product.slug}`} className="relative block overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={img?.alt || product.name} loading="lazy"
          className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" aria-hidden />
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${product.condition === "NEUF" ? "bg-amber-400 text-zinc-950" : "bg-zinc-950/80 text-amber-300 ring-1 ring-amber-400/50"}`}>
          {product.condition === "NEUF" ? "Neuf" : "Occasion"}
        </span>
        <span className={`absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${product.stock > 0 ? "bg-emerald-500/90 text-white" : "bg-red-600/90 text-white"}`}>
          {product.stock > 0 ? (low ? `Plus que ${product.stock} en stock` : `En stock (${product.stock})`) : "Épuisé"}
        </span>
      </Link>
      <div className="space-y-1.5 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-400/90">{product.category.name}</p>
        <Link href={`/produit/${product.slug}`} className="block text-[15px] font-bold leading-snug text-zinc-50 transition hover:text-amber-300">{product.name}</Link>
        {compat && <p className="text-sm text-zinc-400">{compat.model.brand.name} {compat.model.name}{compat.yearFrom ? ` · ${compat.yearFrom}–${compat.yearTo ?? ""}` : ""}</p>}
        <p className="text-xs text-zinc-500">Réf. {product.sku}</p>
        <div className="flex items-center justify-between gap-2 pt-2">
          <span className="text-xl font-extrabold tracking-tight text-amber-300">{formatFcfa(product.priceFcfa)}</span>
          <button
            disabled={product.stock <= 0}
            onClick={() => add({ productId: product.id, name: product.name, sku: product.sku, slug: product.slug, priceFcfa: product.priceFcfa, stock: product.stock })}
            className="rounded-full bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:from-amber-200 hover:to-amber-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
            Ajouter
          </button>
        </div>
      </div>
    </article>
  );
}
