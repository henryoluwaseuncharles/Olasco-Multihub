"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { id: string; name: string; price: number; qty: number };
export type CartOrderList = { id: string; items: CartLine[] };
export type CartVendor = { vendorId: string; vendorName: string; orderLists: CartOrderList[] };
export type CartState = { vendors: CartVendor[] };

type VendorRef = { id: string; name: string };
type ItemRef = { id: string; name: string; price: number };

type CartContextValue = {
  cart: CartState | null;
  vendors: CartVendor[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (vendor: VendorRef, item: ItemRef, orderListId?: string) => string;
  decrement: (vendorId: string, orderListId: string, itemId: string) => void;
  setQty: (vendorId: string, orderListId: string, itemId: string, qty: number) => void;
  removeOrderList: (vendorId: string, orderListId: string) => void;
  removeVendor: (vendorId: string) => void;
  clear: () => void;
  qtyOf: (vendorId: string, orderListId: string | null, itemId: string) => number;
  countOf: (vendorId: string, orderListId?: string) => number;
  subtotalOf: (vendorId: string, orderListId?: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "olasco_cart_v4";
const LEGACY_KEYS = ["olasco_cart_v3", "olasco_cart_v2"];

export function createCartOrderListId() {
  return `list_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function parseStoredCart(raw: string): CartState | null {
  type StoredVendor = {
    vendorId?: unknown;
    vendorName?: unknown;
    orderLists?: unknown;
    items?: unknown;
  };
  const parsed = JSON.parse(raw) as {
    vendors?: StoredVendor[];
    vendorId?: unknown;
    vendorName?: unknown;
    orderLists?: unknown;
    items?: unknown;
  };
  const savedVendors = Array.isArray(parsed.vendors)
    ? parsed.vendors
    : parsed.vendorId && Array.isArray(parsed.items)
      ? [parsed]
      : [];
  const vendors = savedVendors.flatMap((savedVendor) => {
    if (typeof savedVendor.vendorId !== "string" || typeof savedVendor.vendorName !== "string") {
      return [];
    }

    const savedLists: unknown[] = Array.isArray(savedVendor.orderLists)
      ? savedVendor.orderLists
      : Array.isArray(savedVendor.items)
        ? [{ id: createCartOrderListId(), items: savedVendor.items }]
        : [];
    const orderLists = savedLists.flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const list = value as { id?: unknown; items?: unknown };
      if (!Array.isArray(list.items) || list.items.length === 0) return [];
      return [{
        id: typeof list.id === "string" && list.id ? list.id : createCartOrderListId(),
        items: list.items as CartLine[],
      }];
    });

    return orderLists.length
      ? [{ vendorId: savedVendor.vendorId, vendorName: savedVendor.vendorName, orderLists }]
      : [];
  });
  return vendors.length ? { vendors } : null;
}

function loadStoredCart(): CartState | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) return parseStoredCart(stored);

    for (const key of LEGACY_KEYS) {
      const legacy = window.localStorage.getItem(key);
      if (!legacy) continue;
      window.localStorage.removeItem(key);
      return parseStoredCart(legacy);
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

  const add = useCallback((vendor: VendorRef, item: ItemRef, orderListId?: string) => {
    // If no list is specified, create a new order list (one package/batch).
    // Callers that want to append to an existing list must pass its id.
    const targetListId = orderListId ?? createCartOrderListId();

    setCart((current) => {
      const vendors = current
        ? current.vendors.map((group) => ({
            ...group,
            orderLists: group.orderLists.map((list) => ({ ...list, items: [...list.items] })),
          }))
        : [];
      let group = vendors.find((entry) => entry.vendorId === vendor.id);
      if (!group) {
        group = { vendorId: vendor.id, vendorName: vendor.name, orderLists: [] };
        vendors.push(group);
      }

      let orderList = group.orderLists.find((list) => list.id === targetListId);
      if (!orderList) {
        orderList = { id: targetListId, items: [] };
        group.orderLists.push(orderList);
      }

      const existing = orderList.items.find((line) => line.id === item.id);
      if (existing) existing.qty += 1;
      else orderList.items.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
      return { vendors };
    });

    return targetListId;
  }, []);

  const decrement = useCallback((vendorId: string, orderListId: string, itemId: string) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors
        .map((group) => ({
          ...group,
          orderLists: group.orderLists
            .map((list) =>
              group.vendorId === vendorId && list.id === orderListId
                ? {
                    ...list,
                    items: list.items
                      .map((line) => (line.id === itemId ? { ...line, qty: line.qty - 1 } : line))
                      .filter((line) => line.qty > 0),
                  }
                : list,
            )
            .filter((list) => list.items.length > 0),
        }))
        .filter((group) => group.orderLists.length > 0);
      return vendors.length ? { vendors } : null;
    });
  }, []);

  const setQty = useCallback((vendorId: string, orderListId: string, itemId: string, qty: number) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors
        .map((group) => ({
          ...group,
          orderLists: group.orderLists
            .map((list) =>
              group.vendorId === vendorId && list.id === orderListId
                ? {
                    ...list,
                    items: list.items
                      .map((line) =>
                        line.id === itemId ? { ...line, qty: Math.max(0, Math.min(20, qty)) } : line,
                      )
                      .filter((line) => line.qty > 0),
                  }
                : list,
            )
            .filter((list) => list.items.length > 0),
        }))
        .filter((group) => group.orderLists.length > 0);
      return vendors.length ? { vendors } : null;
    });
  }, []);

  const removeOrderList = useCallback((vendorId: string, orderListId: string) => {
    setCart((current) => {
      if (!current) return current;
      const vendors = current.vendors
        .map((group) => ({
          ...group,
          orderLists:
            group.vendorId === vendorId
              ? group.orderLists.filter((list) => list.id !== orderListId)
              : group.orderLists,
        }))
        .filter((group) => group.orderLists.length > 0);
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
      (sum, group) =>
        sum +
        group.orderLists.reduce(
          (groupSum, list) => groupSum + list.items.reduce((listSum, line) => listSum + line.qty, 0),
          0,
        ),
      0,
    );
    const subtotal = vendors.reduce(
      (sum, group) =>
        sum +
        group.orderLists.reduce(
          (groupSum, list) =>
            groupSum + list.items.reduce((listSum, line) => listSum + line.qty * line.price, 0),
          0,
        ),
      0,
    );

    const getLists = (vendorId: string) =>
      vendors.find((group) => group.vendorId === vendorId)?.orderLists ?? [];

    return {
      cart,
      vendors,
      ready,
      count,
      subtotal,
      add,
      decrement,
      setQty,
      removeOrderList,
      removeVendor,
      clear,
      qtyOf: (vendorId, orderListId, itemId) =>
        getLists(vendorId)
          .find((list) => list.id === orderListId)
          ?.items.find((line) => line.id === itemId)?.qty ?? 0,
      countOf: (vendorId, orderListId) =>
        getLists(vendorId)
          .filter((list) => !orderListId || list.id === orderListId)
          .reduce((sum, list) => sum + list.items.reduce((listSum, line) => listSum + line.qty, 0), 0),
      subtotalOf: (vendorId, orderListId) =>
        getLists(vendorId)
          .filter((list) => !orderListId || list.id === orderListId)
          .reduce(
            (sum, list) =>
              sum + list.items.reduce((listSum, line) => listSum + line.qty * line.price, 0),
            0,
          ),
    };
  }, [add, cart, clear, decrement, ready, removeOrderList, removeVendor, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
