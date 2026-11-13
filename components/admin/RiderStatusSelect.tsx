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
          await setRiderStatus(riderId, next);
          router.refresh();
        });
      }}
    >
      <option value="available">available</option>
      <option value="busy">busy</option>
      <option value="offline">offline</option>
    </select>
  );
}
