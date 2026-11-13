"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { ActionButton } from "./ActionButton";
import { resetDemo, saveSettings } from "@/app/actions/admin";
import { naira } from "@/lib/format";
import type { Settings } from "@/lib/types";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [values, setValues] = useState<Settings>(settings);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const update = (key: keyof Settings, value: string | number) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    startTransition(async () => {
      const result = await saveSettings(values as unknown as Record<string, string | number>);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage("Settings saved. The customer app now uses these prices.");
    });
  };

  const money = (key: keyof Settings, label: string, hint?: string) => (
    <div className="field">
      <label htmlFor={`s-${key}`}>{label}</label>
      <div className="input-prefix">
        <span>₦</span>
        <input
          id={`s-${key}`}
          className="input"
          type="number"
          min="0"
          step="50"
          value={values[key] as number}
          onChange={(event) => update(key, Number(event.target.value))}
        />
      </div>
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );

  return (
    <form onSubmit={submit} className="settings-form">
      <div className="settings-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Food delivery</h2>
              <p>Applied to every restaurant order</p>
            </div>
          </div>
          {money("baseFee", "Delivery fee", "Flat fee added to each food order")}
          <div className="field">
            <label htmlFor="s-serviceFeePct">Service fee (%)</label>
            <div className="input-suffix">
              <input
                id="s-serviceFeePct"
                className="input"
                type="number"
                min="0"
                max="30"
                step="0.5"
                value={values.serviceFeePct}
                onChange={(event) => update("serviceFeePct", Number(event.target.value))}
              />
              <span>%</span>
            </div>
            <span className="hint">
              Example: a {naira(5000)} order adds{" "}
              {naira(Math.round((5000 * values.serviceFeePct) / 100))}.
            </span>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Parcel delivery</h2>
              <p>Prices by item size</p>
            </div>
          </div>
          {money("parcelSmall", "Small", "Documents, keys, small packs")}
          {money("parcelMedium", "Medium", "Shoebox, bag, medium package")}
          {money("parcelLarge", "Large", "Bulk items and large packages")}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Appliances</h2>
              <p>Delivery and handling charges</p>
            </div>
          </div>
          {money("applianceDelivery", "Delivery & setup fee", "Added to catalogue purchases")}
          {money("pickupHandling", "Pick-up handling fee", "For appliances bought elsewhere")}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Business contact</h2>
              <p>Shown on the customer app</p>
            </div>
          </div>
          <div className="field">
            <label htmlFor="s-whatsapp">WhatsApp number</label>
            <input
              id="s-whatsapp"
              className="input"
              value={values.whatsapp}
              onChange={(event) => update("whatsapp", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="s-phone">Phone number</label>
            <input
              id="s-phone"
              className="input"
              value={values.phone}
              onChange={(event) => update("phone", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="s-address">Business address</label>
            <input
              id="s-address"
              className="input"
              value={values.businessAddress}
              onChange={(event) => update("businessAddress", event.target.value)}
            />
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Security</h2>
              <p>Used to open the Admin Office</p>
            </div>
          </div>
          <div className="field">
            <label htmlFor="s-adminPin">Admin PIN</label>
            <input
              id="s-adminPin"
              className="input"
              value={values.adminPin}
              onChange={(event) => update("adminPin", event.target.value)}
              minLength={4}
            />
            <span className="hint">Minimum 4 characters. Share only with office staff.</span>
          </div>
        </section>
      </div>

      {message ? (
        <div className="success-inline">
          <Icon name="check" size={15} /> {message}
        </div>
      ) : null}
      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <div className="settings-actions">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
      </div>

      <section className="admin-card danger-card">
        <div className="admin-card-head">
          <div>
            <h2>Demo data</h2>
            <p>Clear orders and put the sample orders back</p>
          </div>
        </div>
        <p className="danger-copy">
          This removes every order, payment and customer order history. The catalogue, menus, riders
          and settings stay intact.
        </p>
        <ActionButton
          action={resetDemo}
          confirm="Reset demo data? All orders will be deleted and the sample orders restored."
          className="btn btn-danger-ghost btn-sm"
        >
          Reset demo data
        </ActionButton>
      </section>
    </form>
  );
}
