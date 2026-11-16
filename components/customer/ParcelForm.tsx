"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { PAY_METHODS, type PublicSettings } from "@/lib/types";
import { openWhatsApp } from "@/lib/whatsapp";

const KINDS = ["Document", "Package", "Message", "Large item"] as const;
type Size = "small" | "medium" | "large";

export function ParcelForm({ settings }: { settings: PublicSettings }) {
  const [kind, setKind] = useState<string>("Package");
  const [size, setSize] = useState<Size>("small");
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [description, setDescription] = useState("");
  const [pay, setPay] = useState<string>(PAY_METHODS[0]);
  const [error, setError] = useState("");

  const prices: Record<Size, number> = {
    small: settings.parcelSmall,
    medium: settings.parcelMedium,
    large: settings.parcelLarge,
  };
  const price = prices[size];

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!senderName.trim() || !senderPhone.trim() || !pickup.trim() || !dropoff.trim() || !receiverName.trim()) {
      setError("Please fill in all required details.");
      return;
    }
    const message = [
      "*Pick up and delivery request - Olasco Multi Hub*",
      "",
      `*Item:* ${kind} (${size})`,
      description ? `*Description:* ${description}` : null,
      "",
      "*Pick-up*",
      `Address: ${pickup}`,
      `Sender: ${senderName}`,
      `Phone: ${senderPhone}`,
      "",
      "*Drop-off*",
      `Address: ${dropoff}`,
      `Receiver: ${receiverName}`,
      receiverPhone ? `Phone: ${receiverPhone}` : null,
      "",
      `*Payment:* ${pay}`,
      `*Total:* ${naira(price)}`,
    ]
      .filter(Boolean)
      .join("\n");
    openWhatsApp(message, settings.whatsapp);
  };

  return (
    <form onSubmit={submit} className="page-pad">
      <div className="service-intro tone-parcel">
        <span className="service-intro-icon">
          <Icon name="box" size={24} />
        </span>
        <div>
          <b>Rider pickup, door to door</b>
          <p>Documents, messages, packages and large items delivered anywhere in Ogbomoso.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>What are we moving?</h2>
        </div>
        <div className="chip-row">
          {KINDS.map((item) => (
            <button key={item} type="button" className={`chip ${kind === item ? "is-on" : ""}`} onClick={() => setKind(item)}>
              {item}
            </button>
          ))}
        </div>

        <div className="panel-head panel-head-tight">
          <h2>How big is it?</h2>
        </div>
        <div className="size-grid">
          {(["small", "medium", "large"] as Size[]).map((item) => (
            <button key={item} type="button" className={`size-card ${size === item ? "is-on" : ""}`} onClick={() => setSize(item)}>
              <b>{item[0].toUpperCase() + item.slice(1)}</b>
              <span>{naira(prices[item])}</span>
              <small>{item === "small" ? "Envelope, keys, food" : item === "medium" ? "Shoebox, bag" : "Appliance, bulk"}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Pick-up</h2>
        </div>
        <div className="field">
          <label htmlFor="pickup">Pick-up address</label>
          <input id="pickup" className="input" value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="Where should the rider collect it?" required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="senderName">Sender&apos;s name</label>
            <input id="senderName" className="input" value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="Your name" required />
          </div>
          <div className="field">
            <label htmlFor="senderPhone">Sender&apos;s phone</label>
            <input id="senderPhone" className="input" inputMode="tel" value={senderPhone} onChange={(event) => setSenderPhone(event.target.value)} placeholder="080..." required />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Drop-off</h2>
        </div>
        <div className="field">
          <label htmlFor="dropoff">Drop-off address</label>
          <input id="dropoff" className="input" value={dropoff} onChange={(event) => setDropoff(event.target.value)} placeholder="Where should we deliver it?" required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="receiverName">Receiver&apos;s name</label>
            <input id="receiverName" className="input" value={receiverName} onChange={(event) => setReceiverName(event.target.value)} placeholder="e.g. Mrs Ade" required />
          </div>
          <div className="field">
            <label htmlFor="receiverPhone">Receiver&apos;s phone</label>
            <input id="receiverPhone" className="input" inputMode="tel" value={receiverPhone} onChange={(event) => setReceiverPhone(event.target.value)} placeholder="080..." />
          </div>
        </div>
        <div className="field">
          <label htmlFor="description">Item description</label>
          <input id="description" className="input" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. brown envelope with documents" />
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
                <small>{method === "Pay on delivery" ? "Pay the rider on arrival" : "Pay now by transfer or card"}</small>
              </span>
              {pay === method ? <Icon name="check" size={17} /> : null}
            </button>
          ))}
        </div>
      </section>

      <section className="summary">
        <div>
          <span>{size[0].toUpperCase() + size.slice(1)} {kind.toLowerCase()} delivery</span>
          <span>{naira(price)}</span>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <span>{naira(price)}</span>
        </div>
      </section>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block btn-lg" type="submit">
        Send request on WhatsApp · {naira(price)}
      </button>
      <p className="checkout-fineprint">
        Your request will be sent to Olasco on WhatsApp for confirmation.
      </p>
    </form>
  );
}
