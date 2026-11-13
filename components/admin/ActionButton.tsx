"use client";

import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const run = () => {
    if (confirm && !window.confirm(confirm)) return;
    setError("");
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.error ?? "Something went wrong.");
        return;
      }
      router.refresh();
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
