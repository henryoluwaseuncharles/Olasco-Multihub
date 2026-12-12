"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Keeps an already-open tab in sync with changes made in the Admin Office. */
export function RefreshOnFocus() {
  const router = useRouter();

  useEffect(() => {
    let last = 0;
    const refreshIfVisible = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      // Throttle to avoid request storms from focus+visibilitychange bursts.
      if (now - last < 30_000) return;
      last = now;
      router.refresh();
    };

    window.addEventListener("focus", refreshIfVisible);
    document.addEventListener("visibilitychange", refreshIfVisible);

    return () => {
      window.removeEventListener("focus", refreshIfVisible);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [router]);

  return null;
}
