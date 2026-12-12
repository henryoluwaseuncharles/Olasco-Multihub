"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import type { PublicSettings } from "@/lib/types";
import { useCart } from "./CartProvider";

export function CheckoutForm({
  settings,
  vendorId,
}: {
  settings: PublicSettings;
  vendorId?: string;
}) {
  const { vendors, ready, add, decrement, removeVendor } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("olasco_checkout_contact");
      if (!raw) return;
      const saved = JSON.parse(raw) as { name?: string; phone?: string; address?: string };
      if (typeof saved.name === "string") setName(saved.name);
      if (typeof saved.phone === "string") setPhone(saved.phone);
      if (typeof saved.address === "string") setAddress(saved.address);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "olasco_checkout_contact",
        JSON.stringify({ name, phone, address }),
      );
    } catch {
      /* ignore */
    }
  }, [name, phone, address]);

  const group = vendorId
    ? vendors.find((entry) => entry.vendorId === vendorId)
    : vendors[0];

  if (!ready) {
    return (
      <div className="page-pad">
        <div className="skeleton-block" />
      </div>
    );
  }

  if (!group || !group.orderLists.some((orderList) => orderList.items.length > 0)) {
    return (
      <div className="page-pad">
        <div className="empty-state">
          <span className="empty-emoji">🛒</span>
          <b>Nothing to check out</b>
          <p>Add a meal from a restaurant and it will show up here.</p>
          <Link href={vendors.length ? "/cart" : "/food"} className="btn btn-primary btn-sm">
            {vendors.length ? "Back to cart" : "Browse restaurants"}
          </Link>
        </div>
      </div>
    );
  }

  const count = group.orderLists.reduce(
    (sum, list) => sum + list.items.reduce((listSum, line) => listSum + line.qty, 0),
    0,
  );
  const subtotal = group.orderLists.reduce(
    (sum, list) => sum + list.items.reduce((listSum, line) => listSum + line.qty * line.price, 0),
    0,
  );
  const total = subtotal;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!name.trim() || phone.replace(/\D/g, "").length < 7 || !address.trim()) {
      setError("Please add your name, phone number and delivery address.");
      return;
    }
    const lines = group.orderLists.flatMap((orderList, index) => [
      `*Order list ${index + 1}*`,
      ...orderList.items.map(
        (line) => `- ${line.qty}x ${line.name} - ${naira(line.price * line.qty)}`,
      ),
      "",
    ]);
    const message = [
      "*Food order - Olasco Multi Hub*",
      "",
      `*Restaurant:* ${group.vendorName}`,
      ...lines,
      `*Total: ${naira(total)}*`,
      "",
      "*Customer details*",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Address: ${address}`,
      note ? `Note: ${note}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    openWhatsApp(message, settings.whatsapp);
  };

  return (
    <form onSubmit={submit} className="page-pad checkout">
      <div className="checkout-vendor">
        <span className="checkout-vendor-icon">
          <Icon name="utensils" size={20} />
        </span>
        <div>
          <span>Ordering from</span>
          <b>{group.vendorName}</b>
        </div>
        <button type="button" className="link-btn danger" onClick={() => removeVendor(group.vendorId)}>
          Clear
        </button>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Your order lists</h2>
          <span>
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
        {group.orderLists.map((orderList, index) => (
          <div className="cart-order-list" key={orderList.id}>
            <div className="cart-order-head">
              <b>Order list {index + 1}</b>
              <span>{orderList.items.reduce((sum, line) => sum + line.qty, 0)} items</span>
            </div>
            <div className="cart-lines">
              {orderList.items.map((line) => (
                <div className="cart-line" key={`${orderList.id}:${line.id}`}>
                  <div className="cart-line-copy">
                    <b>{line.name}</b>
                    <span>{naira(line.price)} each</span>
                  </div>
                  <div className="stepper stepper-sm">
                    <button
                      type="button"
                      onClick={() => decrement(group.vendorId, orderList.id, line.id)}
                      aria-label={`Remove one ${line.name} from order list ${index + 1}`}
                    >
                      <Icon name="minus" size={14} />
                    </button>
                    <b>{line.qty}</b>
                    <button
                      type="button"
                      onClick={() => add({ id: group.vendorId, name: group.vendorName }, line, orderList.id)}
                      aria-label={`Add one ${line.name} to order list ${index + 1}`}
                    >
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <span className="cart-line-total">{naira(line.price * line.qty)}</span>
                </div>
              ))}
            </div>
            <div className="cart-group-total">
              <span>List subtotal</span>
              <b>{naira(orderList.items.reduce((sum, line) => sum + line.qty * line.price, 0))}</b>
            </div>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Delivery details</h2>
        </div>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" required />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone number</label>
          <input id="phone" className="input" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="080..." required />
        </div>
        <div className="field">
          <label htmlFor="address">Delivery address</label>
          <textarea id="address" className="input" rows={2} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="House number, street, landmark, area" required />
        </div>
        <div className="field">
          <label htmlFor="note">Note for the restaurant or rider (optional)</label>
          <input id="note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. extra pepper, call when you arrive" />
        </div>
      </section>

      <section className="summary">
        <div className="summary-total">
          <span>Total</span>
          <span>{naira(total)}</span>
        </div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block btn-lg" type="submit">
        Confirm your order · {naira(total)}
      </button>
      <p className="checkout-fineprint">
        Your order lists stay separate. Send your message in WhatsApp to confirm; your cart stays saved until you clear it.
      </p>
    </form>
  );
}
