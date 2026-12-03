"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/Icon";

export function ActionButton({
  action,
  children,
  confirm,
  className = "btn btn-sm btn-ghost",
  title,
}: {
  action: () => Promise<{ ok: boolean; error?: string }>;
  children: React.ReactNode;
  confirm?: string;
  className?: string;
  title?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const run = () => {
    if (confirm && !window.confirm(confirm)) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) {
          setError(result.error ?? "Something went wrong.");
          return;
        }
        window.location.reload();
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
    <span className="action-wrap">
      <button type="button" className={className} title={title} onClick={run} disabled={pending}>
        {pending ? "…" : children}
      </button>
      {error ? (
        <span className="inline-error" role="alert">
          <Icon name="alert" size={13} /> {error}
        </span>
      ) : null}
    </span>
  );
}
