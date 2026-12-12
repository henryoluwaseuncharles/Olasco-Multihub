"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { openWhatsApp } from "@/lib/whatsapp";
import type { PublicSettings } from "@/lib/types";

export function PickupForm({ settings }: { settings: PublicSettings }) {
  const [item, setItem] = useState("");
  const [store, setStore] = useState("");
  const [pickup, setPickup] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("olasco_pickup_contact");
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, string>;
      if (typeof saved.name === "string") setName(saved.name);
      if (typeof saved.phone === "string") setPhone(saved.phone);
      if (typeof saved.address === "string") setAddress(saved.address);
      if (typeof saved.pickup === "string") setPickup(saved.pickup);
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem("olasco_pickup_contact", JSON.stringify({ name, phone, address, pickup }));
    } catch { /* ignore */ }
  }, [name, phone, address, pickup]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!item.trim() || !pickup.trim() || !name.trim() || phone.replace(/\D/g, "").length < 7 || !address.trim()) {
      setError("Please fill in all required details.");
      return;
    }
    const message = [
      "*Appliance pick up request - Olasco Multi Hub*",
      "",
      `*Item:* ${item}`,
      store ? `*Store:* ${store}` : null,
      `*Pick-up address:* ${pickup}`,
      "",
      "*Deliver to*",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Address: ${address}`,
      note ? `Note: ${note}` : null,
      "",
      "*Please confirm the pick-up and delivery price on WhatsApp.*",
    ]
      .filter(Boolean)
      .join("\n");
    openWhatsApp(message, settings.whatsapp);
  };

  return (
    <form onSubmit={submit}>
      <div className="notice">
        <Icon name="truck" size={17} />
        Bought an appliance elsewhere? Tell us where to collect it and we will deliver it to you.
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>What should we collect?</h2>
        </div>
        <div className="field">
          <label htmlFor="item">Item</label>
          <input id="item" className="input" value={item} onChange={(event) => setItem(event.target.value)} placeholder="e.g. LG 43 inch Smart TV" required />
        </div>
        <div className="field">
          <label htmlFor="store">Seller or store name</label>
          <input id="store" className="input" value={store} onChange={(event) => setStore(event.target.value)} placeholder="e.g. Ade Electronics" />
        </div>
        <div className="field">
          <label htmlFor="pickup">Pick-up address</label>
          <input id="pickup" className="input" value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="Store address" required />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Deliver to</h2>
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
          <input id="note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. handle with care, call the store first" />
        </div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block btn-lg" type="submit">Send request on WhatsApp</button>
    </form>
  );
}
