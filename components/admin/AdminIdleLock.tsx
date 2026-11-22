"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { adminLockAction, touchAdminSession } from "@/app/actions/auth";
import { ADMIN_IDLE_MS } from "@/lib/idle";

const CHECK_MS = 5_000;
const HEARTBEAT_MS = 30_000;
const ACTIVITY_EVENTS = [
  "mousemove",
  "mousedown",
  "pointerdown",
  "keydown",
  "scroll",
  "touchstart",
  "focus",
] as const;

/** Locks the office after five minutes without input, and immediately when
 *  the browser was hidden/away for five minutes. The server enforces the same
 *  deadline on every request; this component just makes the lock instant. */
export function AdminIdleLock() {
  const router = useRouter();
  const locking = useRef(false);

  useEffect(() => {
    let lastActivity = Date.now();
    let lastTouch = Date.now();
    let hiddenAt: number | null = document.visibilityState === "hidden" ? Date.now() : null;

    const lock = async () => {
      if (locking.current) return;
      locking.current = true;
      try {
        await adminLockAction();
      } catch {
        // Even if the cookie clear fails, leave the page so the server can
        // reject the stale session on the next request.
      }
      router.replace("/admin/login?locked=1");
      router.refresh();
    };

    const markActivity = () => {
      lastActivity = Date.now();
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt !== null) {
        const awayFor = Date.now() - hiddenAt;
        hiddenAt = null;
        if (awayFor >= ADMIN_IDLE_MS) {
          void lock();
          return;
        }
      }
      lastActivity = Date.now();
    };

    const tick = async () => {
      if (locking.current || document.visibilityState === "hidden") return;
      const now = Date.now();

      if (hiddenAt !== null && now - hiddenAt >= ADMIN_IDLE_MS) {
        void lock();
        return;
      }
      if (now - lastActivity >= ADMIN_IDLE_MS) {
        void lock();
        return;
      }

      // Only refresh the server deadline while someone is actually here.
      if (now - lastTouch >= HEARTBEAT_MS && now - lastActivity <= HEARTBEAT_MS) {
        lastTouch = now;
        try {
          const result = await touchAdminSession();
          if (!result.ok) void lock();
        } catch {
          // Network hiccup: the server deadline still expires on its own.
        }
      }
    };

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, markActivity, { passive: true }),
    );
    document.addEventListener("visibilitychange", onVisibility);
    const timer = window.setInterval(() => void tick(), CHECK_MS);

    return () => {
      window.clearInterval(timer);
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, markActivity));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  return null;
}
