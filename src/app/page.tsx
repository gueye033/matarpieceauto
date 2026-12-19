import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/products";
import { STORE_NAME } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  let dbError = false;
  try { products = await listProducts({ onlyAvailable: true }); } catch { dbError = true; }
  const categories = [
    { slug: "moteur", label: "Moteur" }, { slug: "freinage", label: "Freinage" },
    { slug: "suspension", label: "Suspension" }, { slug: "pneus-jantes", label: "Pneus et jantes" },
    { slug: "interieur", label: "Intérieur" },
  ];
  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-amber-200/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-amber-950/40 px-6 py-12 text-center">
        <h1 className="text-3xl font-extrabold sm:text-5xl">{STORE_NAME}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-zinc-300">
          Pièces détachées automobiles neuves et d&apos;occasion au Sénégal.
          Trouvez la pièce compatible avec votre véhicule, commandez en ligne,
          on confirme avec vous par WhatsApp ou téléphone.
        </p>
        <form action="/catalogue" className="mx-auto mt-6 flex max-w-xl gap-2">
          <input name="q" placeholder="Rechercher une pièce ou une référence…" className="field" aria-label="Recherche" />
          <button className="btn-gold shrink-0">Chercher</button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <Link key={c.slug} href={`/catalogue?categorie=${c.slug}`}
              className="rounded-full border border-amber-200/20 px-4 py-1.5 text-sm text-amber-200 hover:bg-amber-400/10">{c.label}</Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Pièces disponibles</h2>
          <Link href="/catalogue" className="text-sm text-amber-300 hover:underline">Tout le catalogue →</Link>
        </div>
        {dbError ? (
          <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
            Le catalogue n&apos;est pas encore branché à la base de données. Voir le README pour l&apos;installation.
          </p>
        ) : products.length === 0 ? (
          <p className="text-zinc-400">Aucune pièce pour le moment. Revenez bientôt ou contactez-nous pour une demande précise.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["1. Trouvez votre pièce", "Filtrez par marque, modèle et année de votre véhicule."],
          ["2. Commandez en ligne", "Ajoutez au panier et laissez vos coordonnées. Aucun paiement en ligne pour le moment."],
          ["3. Confirmation rapide", "On vous confirme la disponibilité et la livraison par WhatsApp ou téléphone."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h3 className="font-bold text-amber-300">{t}</h3><p className="mt-1 text-sm text-zinc-300">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
