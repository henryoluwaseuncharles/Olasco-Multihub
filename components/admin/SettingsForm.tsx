"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { ActionButton } from "./ActionButton";
import { clearOrders, saveSettings } from "@/app/actions/admin";
import type { Settings } from "@/lib/types";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [values, setValues] = useState<Settings>(settings);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const update = (key: keyof Settings, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    startTransition(async () => {
      try {
        const result = await saveSettings(values);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setMessage("Settings saved.");
      } catch (error) {
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError("This page was updated. Please refresh and try again.");
      }
    });
  };

  return (
    <form onSubmit={submit} className="settings-form">
      <div className="settings-grid">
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
              type="password"
              autoComplete="new-password"
              value={values.adminPin}
              onChange={(event) => update("adminPin", event.target.value)}
              required
              minLength={4}
              maxLength={12}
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
            <h2>Start fresh</h2>
            <p>Clear all orders so the dashboard starts from zero</p>
          </div>
        </div>
        <p className="danger-copy">
          This removes every order and customer order history, including riders currently
          assigned to orders. The catalogue, menus, riders and settings stay intact.
        </p>
        <ActionButton
          action={clearOrders}
          confirm="Clear all orders? The dashboard, customers and rider job counts will reset to zero. This cannot be undone."
          className="btn btn-danger-ghost btn-sm"
        >
          Clear all orders
        </ActionButton>
      </section>
    </form>
  );
}
