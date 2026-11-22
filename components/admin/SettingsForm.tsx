"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { ActionButton } from "./ActionButton";
import { resetDemo, saveSettings } from "@/app/actions/admin";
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
      const result = await saveSettings(values);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage("Settings saved.");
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
          <div className="field">
            <label htmlFor="s-appDownloadUrl">App download link</label>
            <input
              id="s-appDownloadUrl"
              className="input"
              type="url"
              placeholder="https://…/olasco.apk"
              value={values.appDownloadUrl}
              onChange={(event) => update("appDownloadUrl", event.target.value)}
            />
            <span className="hint">
              Direct link to the app file. The customer app's Download button opens it immediately; leave blank to
              download a web-app shortcut instead.
            </span>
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
            <h2>Demo data</h2>
            <p>Clear orders and put the sample orders back</p>
          </div>
        </div>
        <p className="danger-copy">
          This removes every order and customer order history. The catalogue, menus, riders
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
