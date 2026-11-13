"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AutoRefresh({ interval = 7000, enabled = true }: { interval?: number; enabled?: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => router.refresh(), interval);
    return () => window.clearInterval(timer);
  }, [enabled, interval, router]);

  return null;
}
