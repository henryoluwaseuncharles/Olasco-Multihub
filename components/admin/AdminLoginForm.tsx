"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { adminSignInAction } from "@/app/actions/auth";

export function AdminLoginForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const result = await adminSignInAction(pin);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push(result.redirectTo);
        router.refresh();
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
    <form onSubmit={submit} className="admin-login-form">
      <div className="field">
        <label htmlFor="pin">Admin PIN</label>
        <input
          id="pin"
          className="input input-pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          placeholder="••••"
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          maxLength={12}
          required
        />
      </div>

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}

      <button className="btn btn-primary btn-block" disabled={pending}>
        {pending ? "Checking…" : "Enter Admin Office"}
      </button>

      {process.env.NODE_ENV !== "production" ? (
        <p className="admin-pin-hint">
          Demo PIN: <b>1234</b> — change it in Settings.
        </p>
      ) : null}
    </form>
  );
}
