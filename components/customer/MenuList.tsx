"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { createCartOrderListId, useCart } from "./CartProvider";
import { naira } from "@/lib/format";
import type { MenuItem, Vendor } from "@/lib/types";

export function MenuList({ vendor, items }: { vendor: Vendor; items: MenuItem[] }) {
  const { add, decrement, qtyOf, cart, countOf, subtotalOf } = useCart();
  const searchParams = useSearchParams();
  const requestedListId = searchParams.get("orderList");
  const [listSelection, setListSelection] = useState<{ vendorId: string; listId: string } | null>(null);
  const selectedListId = listSelection?.vendorId === vendor.id ? listSelection.listId : null;
  const vendorOrderLists =
    cart?.vendors.find((group) => group.vendorId === vendor.id)?.orderLists ?? [];
  const requestedListExists = vendorOrderLists.some((list) => list.id === requestedListId);
  const activeListId =
    selectedListId ??
    (requestedListExists ? requestedListId : vendorOrderLists.at(-1)?.id ?? null);

  useEffect(() => {
    if (selectedListId) return;
    const target = requestedListExists ? requestedListId : vendorOrderLists.at(-1)?.id;
    if (target) setListSelection({ vendorId: vendor.id, listId: target });
  }, [requestedListExists, requestedListId, selectedListId, vendor.id, vendorOrderLists]);

  const vendorCount = countOf(vendor.id);
  const vendorSubtotal = subtotalOf(vendor.id);
  const cartIsHere = vendorCount > 0;
  const otherVendors = cart?.vendors.filter((group) => group.vendorId !== vendor.id) ?? [];
  const addItem = (item: MenuItem) => {
    const listId = add(vendor, item, activeListId ?? undefined);
    setListSelection({ vendorId: vendor.id, listId });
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

      <div className="page-pad">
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
            const qty = activeListId ? qtyOf(vendor.id, activeListId, item.id) : 0;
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
                        onClick={() => {
                          if (activeListId) decrement(vendor.id, activeListId, item.id);
                        }}
                        aria-label={`Remove one ${item.name}`}
                      >
                        <Icon name="minus" size={15} />
                      </button>
                      <b>{qty}</b>
                      <button type="button" onClick={() => addItem(item)} aria-label={`Add one ${item.name}`}>
                        <Icon name="plus" size={15} />
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="add-btn" onClick={() => addItem(item)}>
                      <Icon name="plus" size={16} /> Add
                    </button>
                  )
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {cartIsHere ? (
        <div className="cart-bar">
          <Link href="/cart" className="cart-bar-inner">
            <span className="cart-bar-count">{vendorCount}</span>
            <span className="cart-bar-copy">
              <b>{naira(vendorSubtotal)}</b>
              <small>{vendor.name} · {vendorOrderLists.length} order lists</small>
            </span>
            <span className="cart-bar-go">
              View cart <Icon name="chevron-right" size={17} />
            </span>
          </Link>
        </div>
      ) : null}
    </>
  );
}
