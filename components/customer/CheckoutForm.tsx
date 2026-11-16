"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import { PAY_METHODS, type PublicSettings } from "@/lib/types";
import { useCart } from "./CartProvider";

export function CheckoutForm({ settings }: { settings: PublicSettings }) {
  const { cart, ready, subtotal, count, decrement, add, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [pay, setPay] = useState<string>(PAY_METHODS[0]);
  const [error, setError] = useState("");

  const delivery = settings.baseFee;
  const service = Math.round((subtotal * settings.serviceFeePct) / 100);
  const total = subtotal + delivery + service;

  if (!ready) {
    return <div className="page-pad"><div className="skeleton-block" /></div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page-pad">
        <div className="empty-state">
          <span className="empty-emoji">🛒</span>
          <b>Your cart is empty</b>
          <p>Add a meal from a restaurant and it will show up here.</p>
          <Link href="/food" className="btn btn-primary btn-sm">
            Browse restaurants
          </Link>
        </div>
      </div>
    );
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!name.trim() || phone.replace(/\D/g, "").length < 7 || !address.trim()) {
      setError("Please add your name, phone number and delivery address.");
      return;
    }
    const lines = cart.items.map((line) => `- ${line.qty}x ${line.name} - ${naira(line.price * line.qty)}`);
    const message = [
      "*Food Delivery order - Olasco Multi Hub*",
      "",
      `*Restaurant:* ${cart.vendorName}`,
      "*Items:*",
      ...lines,
      "",
      `Subtotal: ${naira(subtotal)}`,
      `Delivery fee: ${naira(delivery)}`,
      `Service fee (${settings.serviceFeePct}%): ${naira(service)}`,
      `*Total: ${naira(total)}*`,
      "",
      "*Customer details*",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Address: ${address}`,
      note ? `Note: ${note}` : null,
      `Payment: ${pay}`,
    ]
      .filter(Boolean)
      .join("\n");
    openWhatsApp(message, settings.whatsapp);
    clear();
  };

  return (
    <form onSubmit={submit} className="page-pad checkout">
      <div className="checkout-vendor">
        <span className="checkout-vendor-icon">
          <Icon name="utensils" size={20} />
        </span>
        <div>
          <span>Ordering from</span>
          <b>{cart.vendorName}</b>
        </div>
        <button type="button" className="link-btn danger" onClick={clear}>
          Clear
        </button>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Your order</h2>
          <span>{count} items</span>
        </div>
        <div className="cart-lines">
          {cart.items.map((line) => (
            <div className="cart-line" key={line.id}>
              <div className="cart-line-copy">
                <b>{line.name}</b>
                <span>{naira(line.price)} each</span>
              </div>
              <div className="stepper stepper-sm">
                <button type="button" onClick={() => decrement(line.id)} aria-label={`Remove one ${line.name}`}>
                  <Icon name="minus" size={14} />
                </button>
                <b>{line.qty}</b>
                <button type="button" onClick={() => add({ id: cart.vendorId, name: cart.vendorName }, line)} aria-label={`Add one ${line.name}`}>
                  <Icon name="plus" size={14} />
                </button>
              </div>
              <span className="cart-line-total">{naira(line.price * line.qty)}</span>
            </div>
          ))}
        </div>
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

      <section className="panel">
        <div className="panel-head">
          <h2>Payment</h2>
        </div>
        <div className="pay-options">
          {PAY_METHODS.map((method) => (
            <button type="button" key={method} className={`pay-option ${pay === method ? "is-on" : ""}`} onClick={() => setPay(method)}>
              <span className="pay-radio" />
              <span>
                <b>{method}</b>
                <small>{method === "Pay on delivery" ? "Pay cash or transfer when it arrives" : "Pay now by transfer or card"}</small>
              </span>
              {pay === method ? <Icon name="check" size={17} /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="summary">
        <div><span>Subtotal</span><span>{naira(subtotal)}</span></div>
        <div><span>Delivery fee</span><span>{naira(delivery)}</span></div>
        <div><span>Service fee ({settings.serviceFeePct}%)</span><span>{naira(service)}</span></div>
        <div className="summary-total"><span>Total</span><span>{naira(total)}</span></div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block btn-lg" type="submit">
        Send order on WhatsApp · {naira(total)}
      </button>
      <p className="checkout-fineprint">
        Your order details will be sent to Olasco on WhatsApp for confirmation.
      </p>
    </form>
  );
}
