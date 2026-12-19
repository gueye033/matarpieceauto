"use client";
import Link from "next/link";
import { useCart } from "./CartProvider";

export function Header({ storeName, whatsapp }: { storeName: string; whatsapp: string | null }) {
  const { count } = useCart();
  const [first, ...rest] = storeName.split(" ");
  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/10 bg-zinc-950/85 shadow-[0_10px_40px_-20px_rgba(0,0,0,1)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5">
        <Link href="/" className="flex items-center gap-2.5" aria-label={storeName}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 text-lg font-black text-zinc-950 shadow-lg shadow-amber-500/30">M</span>
          <span className="leading-none">
            <span className="block text-[17px] font-black tracking-tight text-zinc-50">
              {first} <span className="text-amber-400">{rest.join(" ")}</span>
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Pièces auto · Sénégal</span>
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-2 text-sm text-zinc-300 sm:gap-5">
          <Link href="/catalogue" className="font-medium transition hover:text-amber-300">Catalogue</Link>
          <Link href="/a-propos" className="hidden font-medium transition hover:text-amber-300 md:block">À propos</Link>
          <Link href="/contact" className="hidden font-medium transition hover:text-amber-300 md:block">Contact</Link>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="hidden rounded-full bg-emerald-500 px-3.5 py-1.5 font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:block">
              WhatsApp
            </a>
          )}
          <Link href="/panier" className="rounded-full bg-gradient-to-b from-amber-300 to-amber-500 px-3.5 py-1.5 font-bold text-zinc-950 shadow-lg shadow-amber-500/25 transition hover:from-amber-200 hover:to-amber-400">
            Panier{count > 0 ? ` (${count})` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}
