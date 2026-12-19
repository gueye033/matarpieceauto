import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { SITE_URL, STORE_NAME } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${STORE_NAME} — Pièces détachées automobiles au Sénégal`, template: `%s | ${STORE_NAME}` },
  description: "Pièces détachées automobiles neuves et d'occasion au Sénégal : moteur, freinage, suspension, pneus et jantes. Recherche par marque, modèle et année, commande en ligne, confirmation par WhatsApp.",
  openGraph: { type: "website", locale: "fr_SN", siteName: STORE_NAME },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink("Bonjour, je cherche une pièce automobile.");
  const phone = process.env.NEXT_PUBLIC_PHONE ?? "+221 77 837 40 99";
  return (
    <html lang="fr">
      <body>
        <CartProvider>
          <Header storeName={STORE_NAME} whatsapp={wa} />
          <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-6">{children}</main>
          <footer className="border-t border-amber-200/10 bg-zinc-950">
            <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-zinc-400 sm:grid-cols-3">
              <div>
                <p className="font-bold text-zinc-50">{STORE_NAME}</p>
                <p className="mt-1">Pièces détachées automobiles neuves et d&apos;occasion, au Sénégal.</p>
              </div>
              <nav className="space-y-1">
                <Link href="/catalogue" className="block hover:text-amber-300">Catalogue</Link>
                <Link href="/contact" className="block hover:text-amber-300">Demande de renseignements</Link>
                <Link href="/a-propos" className="block hover:text-amber-300">À propos</Link>
              </nav>
              <div className="space-y-1">
                {wa && <a href={wa} target="_blank" rel="noreferrer" className="block text-emerald-400 hover:underline">WhatsApp : {phone}</a>}
                {phone && <p>Téléphone : {phone}</p>}
                <p>Commandes confirmées par WhatsApp ou téléphone.</p>
              </div>
            </div>
          </footer>
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" aria-label="Contacter sur WhatsApp"
              className="fixed bottom-5 right-5 z-40 rounded-full bg-emerald-500 px-5 py-3 font-semibold text-white shadow-xl hover:bg-emerald-400">
              WhatsApp
            </a>
          )}
        </CartProvider>
      </body>
    </html>
  );
}
