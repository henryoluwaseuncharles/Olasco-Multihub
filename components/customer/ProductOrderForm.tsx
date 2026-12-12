"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import type { Product, PublicSettings } from "@/lib/types";

export function ProductOrderForm({
  product,
  settings,
}: {
  product: Product;
  settings: PublicSettings;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("olasco_checkout_contact");
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, string>;
      if (typeof saved.name === "string") setName(saved.name);
      if (typeof saved.phone === "string") setPhone(saved.phone);
      if (typeof saved.address === "string") setAddress(saved.address);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem("olasco_checkout_contact", JSON.stringify({ name, phone, address }));
    } catch { /* ignore */ }
  }, [name, phone, address]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!name.trim() || phone.replace(/\D/g, "").length < 7 || !address.trim()) {
      setError("Please add your name, phone number and delivery address.");
      return;
    }
    const message = [
      "*Appliance order - Olasco Multi Hub*",
      "",
      `*Product:* ${product.name}`,
      `Category: ${product.category}`,
      `Item price: ${naira(product.price)}`,
      `*Total: ${naira(product.price)}*`,
      "Delivery arrangements will be confirmed on WhatsApp.",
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
    <form onSubmit={submit}>
      <section className="panel">
        <div className="panel-head">
          <h2>Delivery details</h2>
        </div>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" className="input" value={name} onChange={(event) => setName(event.target.value)} required />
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
          <label htmlFor="note">Note (optional)</label>
          <input id="note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. call before delivery" />
        </div>
      </section>

      <section className="summary">
        <div className="summary-total"><span>Total</span><span>{naira(product.price)}</span></div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      {product.stock < 1 ? (
        <div className="error-banner">
          <Icon name="alert" size={16} /> This product is out of stock. Check back soon.
        </div>
      ) : (
        <button className="btn btn-primary btn-block btn-lg" type="submit">
          Send order on WhatsApp · {naira(product.price)}
        </button>
      )}
    </form>
  );
}
