import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { CATEGORIES } from "@/lib/categories";
import { SITE_URL, STORE_NAME } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${STORE_NAME} — Pièces détachées automobiles au Sénégal`, template: `%s | ${STORE_NAME}` },
  description: "Pièces détachées automobiles neuves et d'occasion au Sénégal : moteur, freinage, suspension, pneus et jantes. Recherche par marque, modèle et année, commande en ligne, confirmation par WhatsApp.",
  openGraph: { type: "website", locale: "fr_SN", siteName: STORE_NAME, images: [{ url: "/images/hero.jpg" }] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink("Bonjour, je cherche une pièce automobile.");
  const phone = process.env.NEXT_PUBLIC_PHONE ?? "+221 77 837 40 99";
  return (
    <html lang="fr">
      <body>
        <CartProvider>
          <Header storeName={STORE_NAME} whatsapp={wa} />
          <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-6">{children}</main>
          <footer className="mt-10 border-t border-amber-200/10 bg-zinc-950">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-zinc-400 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-600 font-black text-zinc-950">M</span>
                  <span className="text-base font-black text-zinc-50">{STORE_NAME}</span>
                </p>
                <p className="mt-3 leading-relaxed">Pièces détachées automobiles neuves et d&apos;occasion au Sénégal. Stock réel, prix en FCFA, confirmation humaine par WhatsApp.</p>
              </div>
              <nav aria-label="Catégories">
                <p className="mb-3 font-bold uppercase tracking-wider text-zinc-200">Catégories</p>
                <ul className="space-y-2">
                  {CATEGORIES.map((c) => (
                    <li key={c.slug}><Link href={`/catalogue?categorie=${c.slug}`} className="transition hover:text-amber-300">{c.label}</Link></li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="Boutique">
                <p className="mb-3 font-bold uppercase tracking-wider text-zinc-200">Boutique</p>
                <ul className="space-y-2">
                  <li><Link href="/catalogue" className="transition hover:text-amber-300">Catalogue complet</Link></li>
                  <li><Link href="/panier" className="transition hover:text-amber-300">Mon panier</Link></li>
                  <li><Link href="/contact" className="transition hover:text-amber-300">Demande de renseignements</Link></li>
                  <li><Link href="/a-propos" className="transition hover:text-amber-300">À propos</Link></li>
                </ul>
              </nav>
              <div>
                <p className="mb-3 font-bold uppercase tracking-wider text-zinc-200">Contact</p>
                <ul className="space-y-2">
                  {wa && <li><a href={wa} target="_blank" rel="noreferrer" className="font-semibold text-emerald-400 hover:underline">WhatsApp : {phone}</a></li>}
                  <li>Téléphone : {phone}</li>
                  <li>Sénégal</li>
                  <li>Commandes confirmées par WhatsApp ou téléphone, sans paiement en ligne pour le moment.</li>
                </ul>
              </div>
            </div>
            <div className="border-t border-white/5">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-zinc-500">
                <p>© {new Date().getFullYear()} {STORE_NAME}. Tous droits réservés.</p>
                <p>Photos d&apos;illustration : Pexels.</p>
              </div>
            </div>
          </footer>
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" aria-label="Contacter sur WhatsApp"
              className="fixed bottom-5 right-5 z-40 rounded-full bg-emerald-500 px-5 py-3 font-bold text-white shadow-2xl shadow-emerald-500/40 transition hover:bg-emerald-400 active:scale-95">
              WhatsApp
            </a>
          )}
        </CartProvider>
      </body>
    </html>
  );
}
