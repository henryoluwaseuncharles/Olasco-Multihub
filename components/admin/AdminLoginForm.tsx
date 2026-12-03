"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { adminSignInAction } from "@/app/actions/auth";

const PIN_STORE_KEY = "olasco_admin_pin_enc";
const PIN_KEY_DB = "olasco_admin_auth";
const PIN_KEY_STORE = "keys";
const PIN_KEY_ID = "pin";

function openKeyDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(PIN_KEY_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PIN_KEY_STORE)) db.createObjectStore(PIN_KEY_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getOrCreatePinKey(): Promise<CryptoKey> {
  const db = await openKeyDb();
  const existing = await new Promise<CryptoKey | undefined>((resolve, reject) => {
    const tx = db.transaction(PIN_KEY_STORE, "readonly");
    const req = tx.objectStore(PIN_KEY_STORE).get(PIN_KEY_ID);
    req.onsuccess = () => resolve(req.result as CryptoKey | undefined);
    req.onerror = () => reject(req.error);
  });
  if (existing) {
    db.close();
    return existing;
  }
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PIN_KEY_STORE, "readwrite");
    tx.objectStore(PIN_KEY_STORE).put(key, PIN_KEY_ID);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return key;
}

function bufToB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function b64ToBuf(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function saveEncryptedPin(pin: string) {
  try {
    const key = await getOrCreatePinKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(pin);
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, encoded as BufferSource);
    localStorage.setItem(PIN_STORE_KEY, JSON.stringify({ iv: bufToB64(iv), data: bufToB64(cipher) }));
  } catch {
    // Ignore storage/encryption failures; login still works.
  }
}

async function loadEncryptedPin(): Promise<string> {
  try {
    const raw = localStorage.getItem(PIN_STORE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { iv?: string; data?: string };
    if (!parsed.iv || !parsed.data) return "";
    const key = await getOrCreatePinKey();
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBuf(parsed.iv) as BufferSource },
      key,
      b64ToBuf(parsed.data) as BufferSource,
    );
    return new TextDecoder().decode(plain);
  } catch {
    return "";
  }
}

export function AdminLoginForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    void loadEncryptedPin().then((saved) => {
      if (active && saved) setPin(saved);
    });
    return () => {
      active = false;
    };
  }, []);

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
        await saveEncryptedPin(pin);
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
        setError("Something went wrong. Please refresh and try again.");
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
          placeholder="????"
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
        {pending ? "Checking?" : "Enter Admin Office"}
      </button>
    </form>
  );
}
