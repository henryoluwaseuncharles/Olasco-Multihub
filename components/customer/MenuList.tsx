"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useCart } from "./CartProvider";
import { naira } from "@/lib/format";
import type { MenuItem, Vendor } from "@/lib/types";

export function MenuList({ vendor, items }: { vendor: Vendor; items: MenuItem[] }) {
  const { add, cart, countOf } = useCart();
  const searchParams = useSearchParams();
  const requestedListId = searchParams.get("orderList");
  const [draftItems, setDraftItems] = useState<Record<string, { item: MenuItem; qty: number }>>({});
  const [query, setQuery] = useState("");

  useEffect(() => {
    setDraftItems({});
  }, [vendor.id]);

  // "Add more" in the cart links here with a list id so new picks join that list.
  const vendorLists = cart?.vendors.find((group) => group.vendorId === vendor.id)?.orderLists ?? [];
  const targetListId =
    requestedListId && vendorLists.some((list) => list.id === requestedListId)
      ? requestedListId
      : undefined;

  const q = query.trim().toLowerCase();
  const filteredItems = q
    ? items.filter((item) =>
        item.name.toLowerCase().includes(q) || (item.description ?? "").toLowerCase().includes(q),
      )
    : items;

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

    // One "Add to cart" action = one order list/package. When adding more to an
    // existing list we keep its id; otherwise create a single new list for the batch.
    const listId = targetListId ?? `list_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

    for (const { item, qty } of Object.values(draftItems)) {
      for (let count = 0; count < qty; count += 1) {
        add(vendor, item, listId);
      }
    }

    setDraftItems({});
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

        <div className="menu-section-head">
          <h2>Menu</h2>
          <span>{filteredItems.length} items</span>
        </div>

        <div className="search-box" id="menu-search">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu items"
            aria-label="Search menu items"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <Icon name="close" size={16} />
            </button>
          ) : null}
        </div>

        <div className="menu-list">
          {filteredItems.length === 0 ? <p className="empty-note">No menu item found for "{query}".</p> : null}
          {filteredItems.map((item) => {
            const qty = draftItems[item.id]?.qty ?? 0;
            return (
              <div key={item.id} className={`menu-item ${!item.isAvailable ? "is-soldout" : ""}`}>
                <div className="menu-item-body">
                  <div className="menu-item-title">
                    <b>{item.name}</b>
                    {!item.isAvailable ? <span className="soldout-tag">Sold out</span> : null}
                  </div>
                  {item.description ? <p>{item.description}</p> : null}
                  <span className="menu-item-price">{item.price > 0 ? naira(item.price) : "Price on request"}</span>
                </div>

                {item.isAvailable && vendor.isOpen && item.price > 0 ? (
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

      {vendor.isOpen ? (
        <div className="menu-add-bar">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={addDraftToCart}
            disabled={draftCount === 0}
          >
            <Icon name="cart" size={16} /> Add to cart
            {draftCount > 0
              ? ` · ${draftCount} ${draftCount === 1 ? "item" : "items"} · ${naira(draftSubtotal)}`
              : ""}
          </button>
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
