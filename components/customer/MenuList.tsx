"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useCart } from "./CartProvider";
import { naira } from "@/lib/format";
import type { MenuItem, Vendor } from "@/lib/types";

export function MenuList({ vendor, items }: { vendor: Vendor; items: MenuItem[] }) {
  const { add, decrement, qtyOf, cart, countOf, subtotalOf } = useCart();
  const vendorCount = countOf(vendor.id);
  const vendorSubtotal = subtotalOf(vendor.id);
  const cartIsHere = vendorCount > 0;
  const otherVendors = cart?.vendors.filter((group) => group.vendorId !== vendor.id) ?? [];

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

        <div className="menu-section-head">
          <h2>Menu</h2>
          <span>{items.length} items</span>
        </div>

        <div className="menu-list">
          {items.map((item) => {
            const qty = cartIsHere ? qtyOf(vendor.id, item.id) : 0;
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
                      <button type="button" onClick={() => decrement(vendor.id, item.id)} aria-label={`Remove one ${item.name}`}>
                        <Icon name="minus" size={15} />
                      </button>
                      <b>{qty}</b>
                      <button type="button" onClick={() => add(vendor, item)} aria-label={`Add one ${item.name}`}>
                        <Icon name="plus" size={15} />
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="add-btn" onClick={() => add(vendor, item)}>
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
              <small>{vendor.name}</small>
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
