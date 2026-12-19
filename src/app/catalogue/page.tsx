import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";
import { listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Catalogue de pièces détachées",
  description: "Catalogue de pièces automobiles neuves et d'occasion au Sénégal, filtrable par marque, modèle, année et catégorie.",
};

type Search = { q?: string; categorie?: string; marque?: string; modele?: string; annee?: string; etat?: string };

export default async function CataloguePage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  let categories: { slug: string; name: string }[] = [];
  let brands: { slug: string; name: string; models: { slug: string; name: string }[] }[] = [];
  let dbError = false;
  try {
    [products, categories, brands] = await Promise.all([
      listProducts({
        q: sp.q, category: sp.categorie, brand: sp.marque, model: sp.modele,
        year: sp.annee ? Number(sp.annee) : undefined,
        condition: sp.etat === "NEUF" || sp.etat === "OCCASION" ? sp.etat : undefined,
      }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.vehicleBrand.findMany({ include: { models: { orderBy: { name: "asc" } } }, orderBy: { name: "asc" } }),
    ]);
  } catch { dbError = true; }
  const models = brands.flatMap((b) => b.models.map((m) => ({ ...m, brand: b.name })));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Catalogue</h1>
      <form className="grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label" htmlFor="q">Recherche / référence</label>
          <input id="q" name="q" defaultValue={sp.q} className="field" placeholder="Alternateur, EX-ALT…" /></div>
        <div><label className="label" htmlFor="categorie">Catégorie</label>
          <select id="categorie" name="categorie" defaultValue={sp.categorie ?? ""} className="field">
            <option value="">Toutes</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="marque">Marque du véhicule</label>
          <select id="marque" name="marque" defaultValue={sp.marque ?? ""} className="field">
            <option value="">Toutes</option>
            {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="modele">Modèle</label>
          <select id="modele" name="modele" defaultValue={sp.modele ?? ""} className="field">
            <option value="">Tous</option>
            {models.map((m) => <option key={`${m.brand}-${m.slug}`} value={m.slug}>{m.brand} {m.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="annee">Année</label>
          <input id="annee" name="annee" type="number" min={1950} max={2100} defaultValue={sp.annee} className="field" placeholder="2016" /></div>
        <div><label className="label" htmlFor="etat">État</label>
          <select id="etat" name="etat" defaultValue={sp.etat ?? ""} className="field">
            <option value="">Neuf et occasion</option><option value="NEUF">Neuf</option><option value="OCCASION">Occasion</option>
          </select></div>
        <div className="flex items-end gap-2">
          <button className="btn-gold">Filtrer</button>
          <a href="/catalogue" className="btn-ghost">Réinitialiser</a>
        </div>
      </form>

      {dbError ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">Base de données non branchée : voir le README.</p>
      ) : products.length === 0 ? (
        <p className="text-zinc-400">Aucune pièce ne correspond. Essayez d&apos;autres filtres ou <a className="text-amber-300 underline" href="/contact">envoyez-nous votre demande</a>.</p>
      ) : (
        <>
          <p className="text-sm text-zinc-400">{products.length} pièce(s)</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
