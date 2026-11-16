"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { id: string; name: string; price: number; qty: number };
export type CartVendor = { vendorId: string; vendorName: string; items: CartLine[] };
export type CartState = { vendors: CartVendor[] };

type VendorRef = { id: string; name: string };
type ItemRef = { id: string; name: string; price: number };

type CartContextValue = {
  cart: CartState | null;
  vendors: CartVendor[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (vendor: VendorRef, item: ItemRef) => void;
  decrement: (vendorId: string, itemId: string) => void;
  setQty: (vendorId: string, itemId: string, qty: number) => void;
  removeVendor: (vendorId: string) => void;
  clear: () => void;
  qtyOf: (vendorId: string, itemId: string) => number;
  countOf: (vendorId: string) => number;
  subtotalOf: (vendorId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "olasco_cart_v3";
const LEGACY_KEY = "olasco_cart_v2";

function loadStoredCart(): CartState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartState;
      if (parsed && Array.isArray(parsed.vendors)) return parsed;
    }
    // Migrate a single-vendor cart saved by an older version of the app.
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy) as { vendorId: string; vendorName: string; items: CartLine[] };
      window.localStorage.removeItem(LEGACY_KEY);
      if (old?.vendorId && Array.isArray(old.items) && old.items.length) {
        return { vendors: [{ vendorId: old.vendorId, vendorName: old.vendorName, items: old.items }] };
      }
    }
  } catch {
    /* ignore malformed cart */
  }
  return null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(loadStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (cart && cart.vendors.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage may be unavailable */
    }
  }, [cart, ready]);

  const add = useCallback((vendor: VendorRef, item: ItemRef) => {
    setCart((current) => {
      const vendors = current ? current.vendors.map((group) => ({ ...group, items: [...group.items] })) : [];
      let group = vendors.find((entry) => entry.vendorId === vendor.id);
      if (!group) {
        group = { vendorId: vendor.id, vendorName: vendor.name, items: [] };
        vendors.push(group);
      }
      const existing = group.items.find((line) => line.id === item.id);
      if (existing) existing.qty += 1;
      else group.items.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
      return { vendors };
    });
  }, []);

  const decrement = useCallback((vendorId: string, itemId: string) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors
        .map((group) =>
          group.vendorId === vendorId
            ? {
                ...group,
                items: group.items
                  .map((line) => (line.id === itemId ? { ...line, qty: line.qty - 1 } : line))
                  .filter((line) => line.qty > 0),
              }
            : group,
        )
        .filter((group) => group.items.length > 0);
      return vendors.length ? { vendors } : null;
    });
  }, []);

  const setQty = useCallback((vendorId: string, itemId: string, qty: number) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors
        .map((group) =>
          group.vendorId === vendorId
            ? {
                ...group,
                items: group.items
                  .map((line) => (line.id === itemId ? { ...line, qty: Math.max(0, Math.min(20, qty)) } : line))
                  .filter((line) => line.qty > 0),
              }
            : group,
        )
        .filter((group) => group.items.length > 0);
      return vendors.length ? { vendors } : null;
    });
  }, []);

  const removeVendor = useCallback((vendorId: string) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors.filter((group) => group.vendorId !== vendorId);
      return vendors.length ? { vendors } : null;
    });
  }, []);

  const clear = useCallback(() => setCart(null), []);

  const value = useMemo<CartContextValue>(() => {
    const vendors = cart?.vendors ?? [];
    const count = vendors.reduce(
      (sum, group) => sum + group.items.reduce((groupSum, line) => groupSum + line.qty, 0),
      0,
    );
    const subtotal = vendors.reduce(
      (sum, group) => sum + group.items.reduce((groupSum, line) => groupSum + line.qty * line.price, 0),
      0,
    );
    return {
      cart,
      vendors,
      ready,
      count,
      subtotal,
      add,
      decrement,
      setQty,
      removeVendor,
      clear,
      qtyOf: (vendorId, itemId) =>
        vendors.find((group) => group.vendorId === vendorId)?.items.find((line) => line.id === itemId)?.qty ?? 0,
      countOf: (vendorId) =>
        vendors
          .find((group) => group.vendorId === vendorId)
          ?.items.reduce((groupSum, line) => groupSum + line.qty, 0) ?? 0,
      subtotalOf: (vendorId) =>
        vendors
          .find((group) => group.vendorId === vendorId)
          ?.items.reduce((groupSum, line) => groupSum + line.qty * line.price, 0) ?? 0,
    };
  }, [add, cart, clear, decrement, ready, removeVendor, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
