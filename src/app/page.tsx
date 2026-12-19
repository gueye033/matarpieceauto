import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/products";
import { CATEGORIES } from "@/lib/categories";
import { whatsappLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  let dbError = false;
  try { products = await listProducts({ onlyAvailable: true }); } catch { dbError = true; }
  const wa = whatsappLink("Bonjour, je cherche une pièce automobile. Pouvez-vous m'aider ?");
  const phone = process.env.NEXT_PUBLIC_PHONE ?? "+221 77 837 40 99";

  return (
    <div className="space-y-16 pb-4">
      {/* HERO plein écran */}
      <section className="relative -mx-4 -mt-6 overflow-hidden sm:mx-0 sm:mt-0 sm:rounded-[2rem] sm:border sm:border-amber-200/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero.jpg" alt="Atelier automobile Matar Pièces Auto" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/25" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/40" aria-hidden />
        <div className="relative px-5 py-16 sm:px-10 sm:py-24 lg:py-28">
          <p className="eyebrow rise">Pièces neuves &amp; occasion · Sénégal</p>
          <h1 className="rise rise-1 mt-3 max-w-2xl text-4xl font-black leading-[1.05] text-white sm:text-6xl">
            La bonne pièce, <span className="text-amber-400">au bon prix</span>, sans perdre de temps.
          </h1>
          <p className="rise rise-2 mt-4 max-w-xl text-base text-zinc-200 sm:text-lg">
            Trouvez la pièce compatible avec votre véhicule, commandez en ligne,
            on confirme avec vous par WhatsApp ou téléphone.
          </p>
          <form action="/catalogue" className="rise rise-3 mt-7 flex max-w-xl gap-2 rounded-full border border-white/15 bg-black/50 p-1.5 backdrop-blur">
            <input name="q" placeholder="Rechercher une pièce ou une référence…"
              className="w-full bg-transparent px-4 text-zinc-50 outline-none placeholder:text-zinc-400" aria-label="Recherche" />
            <button className="btn-gold shrink-0">Chercher</button>
          </form>
          <div className="rise rise-3 mt-7 flex flex-wrap gap-2 text-[13px] font-semibold">
            {["Stock réel affiché", "Confirmation WhatsApp", "Retrait & livraison au Sénégal"].map((b) => (
              <span key={b} className="rounded-full border border-amber-300/30 bg-black/45 px-3.5 py-1.5 text-amber-200 backdrop-blur">✓ {b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CATÉGORIES */}
      <section>
        <p className="eyebrow">Nos univers</p>
        <div className="mb-5 mt-1 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-black sm:text-3xl">Acheter par catégorie</h2>
          <Link href="/catalogue" className="shrink-0 text-sm font-semibold text-amber-300 hover:underline">Tout le catalogue →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {CATEGORIES.map((c, i) => (
            <Link key={c.slug} href={`/catalogue?categorie=${c.slug}`}
              className={`group relative overflow-hidden rounded-3xl border border-white/10 ${i === 0 ? "col-span-2 lg:col-span-1" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.label} loading="lazy" className="h-40 w-full object-cover transition duration-500 group-hover:scale-110 sm:h-52" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" aria-hidden />
              <span className="absolute inset-x-0 bottom-0 p-4">
                <span className="block text-base font-black text-white sm:text-lg">{c.label}</span>
                <span className="mt-0.5 hidden text-xs text-zinc-300 sm:block">{c.tagline}</span>
                <span className="mt-1.5 inline-block text-xs font-bold text-amber-300">Voir les pièces →</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* PIÈCES */}
      <section>
        <p className="eyebrow">En stock maintenant</p>
        <div className="mb-5 mt-1 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-black sm:text-3xl">Pièces disponibles</h2>
          <Link href="/catalogue" className="shrink-0 text-sm font-semibold text-amber-300 hover:underline">Tout voir →</Link>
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

      {/* COMMENT ÇA MARCHE */}
      <section>
        <p className="eyebrow">Simple et rapide</p>
        <h2 className="mb-5 mt-1 text-2xl font-black sm:text-3xl">Comment ça marche</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["1", "Trouvez votre pièce", "Filtrez par marque, modèle et année de votre véhicule, ou cherchez par référence."],
            ["2", "Commandez en ligne", "Ajoutez au panier et laissez vos coordonnées. Aucun paiement en ligne pour le moment."],
            ["3", "Confirmation rapide", "On vous confirme la disponibilité, le prix final et la livraison par WhatsApp ou téléphone."],
          ].map(([n, t, d]) => (
            <div key={n} className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 p-6">
              <span className="absolute -right-2 -top-4 text-7xl font-black text-amber-400/10" aria-hidden>{n}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-600 font-black text-zinc-950">{n}</span>
              <h3 className="mt-4 font-bold text-zinc-50">{t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BANDEAU WHATSAPP */}
      {wa && (
        <section className="relative overflow-hidden rounded-[2rem] border border-emerald-400/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/moteur.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/80 to-emerald-950/60" aria-hidden />
          <div className="relative px-6 py-10 sm:px-10">
            <h2 className="max-w-lg text-2xl font-black text-white sm:text-3xl">Vous ne trouvez pas votre pièce ?</h2>
            <p className="mt-2 max-w-lg text-zinc-200">
              Envoyez-nous la marque, le modèle et l&apos;année de votre véhicule sur WhatsApp,
              on cherche pour vous et on vous répond avec le prix.
            </p>
            <a href={wa} target="_blank" rel="noreferrer"
              className="mt-5 inline-block rounded-full bg-emerald-500 px-6 py-3 font-bold text-white shadow-xl shadow-emerald-500/30 transition hover:bg-emerald-400 active:scale-95">
              Écrire sur WhatsApp · {phone}
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
