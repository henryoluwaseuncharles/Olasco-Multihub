"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import { PAY_METHODS, type PublicSettings } from "@/lib/types";

export function PickupForm({ settings }: { settings: PublicSettings }) {
  const [item, setItem] = useState("");
  const [store, setStore] = useState("");
  const [pickup, setPickup] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [pay, setPay] = useState<string>(PAY_METHODS[0]);
  const [error, setError] = useState("");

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
      `*Payment:* ${pay}`,
      `*Handling & delivery:* ${naira(settings.pickupHandling)}`,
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
                <small>{method === "Pay on delivery" ? "Pay when the item arrives" : "Pay now by transfer or card"}</small>
              </span>
              {pay === method ? <Icon name="check" size={17} /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="summary">
        <div><span>Handling & delivery</span><span>{naira(settings.pickupHandling)}</span></div>
        <div className="summary-total"><span>Total</span><span>{naira(settings.pickupHandling)}</span></div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block btn-lg" type="submit">
        Send request on WhatsApp · {naira(settings.pickupHandling)}
      </button>
    </form>
  );
}
