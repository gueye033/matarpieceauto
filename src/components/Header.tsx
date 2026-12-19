"use client";
import Link from "next/link";
import { useCart } from "./CartProvider";

export function Header({ storeName, whatsapp }: { storeName: string; whatsapp: string | null }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/10 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-zinc-50">
          {storeName} <span className="text-amber-400">·</span>
        </Link>
        <nav className="ml-auto flex items-center gap-4 text-sm text-zinc-300">
          <Link href="/catalogue" className="hover:text-amber-300">Catalogue</Link>
          <Link href="/a-propos" className="hidden hover:text-amber-300 sm:block">À propos</Link>
          <Link href="/contact" className="hidden hover:text-amber-300 sm:block">Contact</Link>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="hidden rounded-full bg-emerald-500 px-3 py-1.5 font-semibold text-white hover:bg-emerald-400 sm:block">
              WhatsApp
            </a>
          )}
          <Link href="/panier" className="rounded-full bg-amber-400 px-3 py-1.5 font-semibold text-zinc-950 hover:bg-amber-300">
            Panier{count > 0 ? ` (${count})` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}
