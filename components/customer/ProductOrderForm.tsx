"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import { PAY_METHODS, type Product, type PublicSettings } from "@/lib/types";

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
  const [pay, setPay] = useState<string>(PAY_METHODS[0]);
  const [error, setError] = useState("");

  const total = useMemo(() => product.price + settings.applianceDelivery, [product.price, settings.applianceDelivery]);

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
      `Delivery & setup: ${naira(settings.applianceDelivery)}`,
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
                <small>{method === "Pay on delivery" ? "Pay when the item is delivered" : "Pay now by transfer or card"}</small>
              </span>
              {pay === method ? <Icon name="check" size={17} /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="summary">
        <div><span>Item</span><span>{naira(product.price)}</span></div>
        <div><span>Delivery & setup</span><span>{naira(settings.applianceDelivery)}</span></div>
        <div className="summary-total"><span>Total</span><span>{naira(total)}</span></div>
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
          Send order on WhatsApp · {naira(total)}
        </button>
      )}
    </form>
  );
}
