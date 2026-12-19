"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = { productId: string; name: string; sku: string; slug: string; priceFcfa: number; quantity: number; stock: number };
type CartCtx = {
  items: CartItem[]; count: number; totalFcfa: number;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void; clear: () => void;
};
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("matar-cart") || "[]")); } catch { /* panier vide */ }
  }, []);
  useEffect(() => { localStorage.setItem("matar-cart", JSON.stringify(items)); }, [items]);

  const add = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) return prev.map((i) => i.productId === item.productId
        ? { ...i, quantity: Math.min(i.quantity + quantity, i.stock) } : i);
      return [...prev, { ...item, quantity: Math.min(quantity, item.stock) }];
    });
  }, []);
  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => prev.map((i) => i.productId === productId
      ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i));
  }, []);
  const remove = useCallback((productId: string) => setItems((p) => p.filter((i) => i.productId !== productId)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items, add, setQuantity, remove, clear,
    count: items.reduce((s, i) => s + i.quantity, 0),
    totalFcfa: items.reduce((s, i) => s + i.quantity * i.priceFcfa, 0),
  }), [items, add, setQuantity, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart hors CartProvider");
  return ctx;
}
