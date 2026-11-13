"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { id: string; name: string; price: number; qty: number };
export type CartState = { vendorId: string; vendorName: string; items: CartLine[] };

type CartContextValue = {
  cart: CartState | null;
  ready: boolean;
  count: number;
  subtotal: number;
  add: (vendor: { id: string; name: string }, item: { id: string; name: string; price: number }) => void;
  decrement: (itemId: string) => void;
  setQty: (itemId: string, qty: number) => void;
  clear: () => void;
  qtyOf: (itemId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "olasco_cart_v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setCart(JSON.parse(raw) as CartState);
    } catch {
      /* ignore malformed cart */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (cart && cart.items.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage may be unavailable */
    }
  }, [cart, ready]);

  const add = useCallback(
    (vendor: { id: string; name: string }, item: { id: string; name: string; price: number }) => {
      setCart((current) => {
        const base: CartState =
          current && current.vendorId === vendor.id
            ? current
            : { vendorId: vendor.id, vendorName: vendor.name, items: [] };
        const existing = base.items.find((line) => line.id === item.id);
        const items = existing
          ? base.items.map((line) =>
              line.id === item.id ? { ...line, qty: line.qty + 1 } : line,
            )
          : [...base.items, { ...item, qty: 1 }];
        return { ...base, items };
      });
    },
    [],
  );

  const decrement = useCallback((itemId: string) => {
    setCart((current) => {
      if (!current) return current;
      const items = current.items
        .map((line) => (line.id === itemId ? { ...line, qty: line.qty - 1 } : line))
        .filter((line) => line.qty > 0);
      return items.length ? { ...current, items } : null;
    });
  }, []);

  const setQty = useCallback((itemId: string, qty: number) => {
    setCart((current) => {
      if (!current) return current;
      const items = current.items
        .map((line) => (line.id === itemId ? { ...line, qty: Math.max(0, Math.min(20, qty)) } : line))
        .filter((line) => line.qty > 0);
      return items.length ? { ...current, items } : null;
    });
  }, []);

  const clear = useCallback(() => setCart(null), []);

  const value = useMemo<CartContextValue>(() => {
    const count = cart ? cart.items.reduce((sum, line) => sum + line.qty, 0) : 0;
    const subtotal = cart ? cart.items.reduce((sum, line) => sum + line.qty * line.price, 0) : 0;
    return {
      cart,
      ready,
      count,
      subtotal,
      add,
      decrement,
      setQty,
      clear,
      qtyOf: (itemId: string) => cart?.items.find((line) => line.id === itemId)?.qty ?? 0,
    };
  }, [add, cart, clear, decrement, ready, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
