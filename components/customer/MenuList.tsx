"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { createCartOrderListId, useCart } from "./CartProvider";
import { naira } from "@/lib/format";
import type { MenuItem, Vendor } from "@/lib/types";

export function MenuList({ vendor, items }: { vendor: Vendor; items: MenuItem[] }) {
  const { add, ready, cart, countOf } = useCart();
  const searchParams = useSearchParams();
  const requestedListId = searchParams.get("orderList");
  const [listSelection, setListSelection] = useState<{ vendorId: string; listId: string } | null>(null);
  const [draftItems, setDraftItems] = useState<Record<string, { item: MenuItem; qty: number }>>({});
  const selectedListId = listSelection?.vendorId === vendor.id ? listSelection.listId : null;
  const vendorOrderLists =
    cart?.vendors.find((group) => group.vendorId === vendor.id)?.orderLists ?? [];
  const requestedListExists = vendorOrderLists.some((list) => list.id === requestedListId);
  const activeListId =
    selectedListId ??
    (requestedListExists ? requestedListId : null);

  useEffect(() => {
    setDraftItems({});
  }, [vendor.id]);

  useEffect(() => {
    if (!ready) return;
    if (selectedListId) return;
    const target =
      requestedListExists && requestedListId ? requestedListId : createCartOrderListId();
    setListSelection({ vendorId: vendor.id, listId: target });
  }, [ready, requestedListExists, requestedListId, selectedListId, vendor.id]);

  const vendorCount = countOf(vendor.id);
  const draftCount = Object.values(draftItems).reduce((sum, entry) => sum + entry.qty, 0);
  const draftSubtotal = Object.values(draftItems).reduce(
    (sum, entry) => sum + entry.qty * entry.item.price,
    0,
  );
  const otherVendors = cart?.vendors.filter((group) => group.vendorId !== vendor.id) ?? [];
  const changeDraftQty = (item: MenuItem, change: number) => {
    setDraftItems((current) => {
      const currentEntry = current[item.id];
      const qty = (currentEntry?.qty ?? 0) + change;
      if (qty <= 0) {
        const next = { ...current };
        delete next[item.id];
        return next;
      }
      return { ...current, [item.id]: { item, qty } };
    });
  };
  const addDraftToCart = () => {
    if (draftCount === 0) return;

    const listId = activeListId ?? createCartOrderListId();
    for (const { item, qty } of Object.values(draftItems)) {
      for (let count = 0; count < qty; count += 1) {
        add(vendor, item, listId);
      }
    }

    setDraftItems({});
    setListSelection({ vendorId: vendor.id, listId: createCartOrderListId() });
  };

  return (
    <>
      <div className="menu-hero">
        <span className="menu-hero-emoji">
          {vendor.image ? (
            <img src={vendor.image} alt={vendor.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
          ) : (
            vendor.emoji
          )}
        </span>
        <div>
          <h1>{vendor.name}</h1>
          <p>
            {vendor.cuisine} <span className="dot" /> <Icon name="star" size={12} filled className="star" /> {vendor.rating.toFixed(1)}{" "}
            <span className="dot" /> {vendor.eta} min
          </p>
          <span className={`pill ${vendor.isOpen ? "pill-open" : "pill-closed"}`}>
            {vendor.isOpen ? "Open now" : "Unavailable"}
          </span>
        </div>
      </div>

      <div className="page-pad menu-page-pad">
        {!vendor.isOpen ? (
          <div className="notice notice-warn">
            <Icon name="clock" size={17} />
            This restaurant is unavailable right now. You can browse the menu, but you cannot order.
          </div>
        ) : null}

        {otherVendors.length > 0 ? (
          <div className="notice">
            <Icon name="cart" size={17} />
            You also have items from <b>{otherVendors.map((group) => group.vendorName).join(", ")}</b>. Each
            restaurant is checked out separately.
          </div>
        ) : null}

        {vendor.isOpen ? (
          <div className="order-list-selector">
            <label htmlFor="active-order-list">Add meals to</label>
            <select
              className="input"
              id="active-order-list"
              value={activeListId ?? ""}
              onChange={(event) => {
                const listId = event.target.value;
                setListSelection(listId ? { vendorId: vendor.id, listId } : null);
              }}
            >
              {!activeListId ? <option value="" disabled>Start a new order list</option> : null}
              {vendorOrderLists.map((list, index) => (
                <option key={list.id} value={list.id}>
                  Order list {index + 1} ({list.items.length} items)
                </option>
              ))}
              {activeListId && !vendorOrderLists.some((list) => list.id === activeListId) ? (
                <option value={activeListId}>New order list</option>
              ) : null}
            </select>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                setListSelection({ vendorId: vendor.id, listId: createCartOrderListId() })
              }
            >
              + New list
            </button>
            <small>Items in different lists stay separate for the restaurant and rider.</small>
          </div>
        ) : null}

        <div className="menu-section-head">
          <h2>Menu</h2>
          <span>{items.length} items</span>
        </div>

        <div className="menu-list">
          {items.map((item) => {
            const qty = draftItems[item.id]?.qty ?? 0;
            return (
              <div key={item.id} className={`menu-item ${!item.isAvailable ? "is-soldout" : ""}`}>
                <div className="menu-item-body">
                  <div className="menu-item-title">
                    <b>{item.name}</b>
                    {!item.isAvailable ? <span className="soldout-tag">Sold out</span> : null}
                  </div>
                  {item.description ? <p>{item.description}</p> : null}
                  <span className="menu-item-price">{naira(item.price)}</span>
                </div>

                {item.isAvailable && vendor.isOpen ? (
                  qty > 0 ? (
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => changeDraftQty(item, -1)}
                        aria-label={`Remove one ${item.name} from your selection`}
                      >
                        <Icon name="minus" size={15} />
                      </button>
                      <b>{qty}</b>
                      <button
                        type="button"
                        onClick={() => changeDraftQty(item, 1)}
                        aria-label={`Add one ${item.name} to your selection`}
                      >
                        <Icon name="plus" size={15} />
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="add-btn" onClick={() => changeDraftQty(item, 1)}>
                      <Icon name="plus" size={16} /> Add
                    </button>
                  )
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {draftCount > 0 || vendorCount > 0 ? (
        <div className="menu-add-bar">
          {draftCount > 0 ? (
            <button type="button" className="btn btn-primary btn-lg" onClick={addDraftToCart}>
              Add to cart · {draftCount} {draftCount === 1 ? "item" : "items"} · {naira(draftSubtotal)}
            </button>
          ) : null}
          {vendorCount > 0 ? (
            <Link href="/cart" className="menu-add-cart-link">
              View cart <Icon name="chevron-right" size={16} />
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
