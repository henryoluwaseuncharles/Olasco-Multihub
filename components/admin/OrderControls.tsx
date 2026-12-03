"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import {
  advanceOrder,
  assignRider,
  cancelOrderAdmin,
  markOrderPaid,
} from "@/app/actions/admin";
import type { Rider } from "@/lib/types";

export function OrderControls({
  orderNo,
  next,
  isPaid,
  canCancel,
  riders,
  riderId,
}: {
  orderNo: string;
  next: string | null;
  isPaid: boolean;
  canCancel: boolean;
  riders: Rider[];
  riderId: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [rider, setRider] = useState(riderId ?? "");

  const run = (action: () => Promise<{ ok: boolean; error?: string }>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) {
          setError(result.error ?? "Something went wrong.");
          return;
        }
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
    <div className="order-controls">
      {next ? (
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={pending}
          onClick={() => run(() => advanceOrder(orderNo))}
        >
          {pending ? "Updating…" : `Mark as ${next}`}
          <Icon name="chevron-right" size={16} />
        </button>
      ) : (
        <div className="control-note">No further status for this order.</div>
      )}

      <div className="control-block">
        <label htmlFor="rider">Assign rider</label>
        <select
          id="rider"
          className="input"
          value={rider}
          disabled={pending}
          onChange={(event) => {
            const value = event.target.value;
            setRider(value);
            run(() => assignRider(orderNo, value));
          }}
        >
          <option value="">— No rider —</option>
          {riders.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {item.vehicle} ({item.status})
            </option>
          ))}
        </select>
        <p className="hint">Parcel orders move to “Rider assigned” automatically.</p>
      </div>

      {!isPaid && canCancel ? (
        <button
          type="button"
          className="btn btn-ghost btn-block"
          disabled={pending}
          onClick={() => run(() => markOrderPaid(orderNo))}
        >
          <Icon name="wallet" size={16} /> Mark as paid
        </button>
      ) : null}

      {canCancel ? (
        <button
          type="button"
          className="btn btn-danger-ghost btn-block"
          disabled={pending}
          onClick={() => run(() => cancelOrderAdmin(orderNo), "Cancel this order? This cannot be undone.")}
        >
          Cancel order
        </button>
      ) : null}

      {error ? (
        <div className="error-banner" role="alert">
          <Icon name="alert" size={16} /> {error}
        </div>
      ) : null}
    </div>
  );
}
