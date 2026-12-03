"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setRiderStatus } from "@/app/actions/admin";

export function RiderStatusSelect({ riderId, status }: { riderId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      className={`status-select is-${value}`}
      value={value}
      disabled={pending}
      aria-label="Rider availability"
      onChange={(event) => {
        const next = event.target.value;
        setValue(next);
        startTransition(async () => {
          try {
            const result = await setRiderStatus(riderId, next);
            if (result && !result.ok) {
              setValue(status);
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
            setValue(status);
          }
        });
      }}
    >
      <option value="available">available</option>
      <option value="busy">busy</option>
      <option value="offline">offline</option>
    </select>
  );
}
