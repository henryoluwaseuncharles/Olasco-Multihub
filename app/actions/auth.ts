"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { clearSession, getSession, setSession } from "@/lib/auth";
import { getSettingsStrict } from "@/lib/data";

function isQuotaError(error: unknown) {
  const code = (error as { code?: unknown })?.code;
  const message = String((error as { message?: unknown })?.message ?? "");
  return code === 8 || code === "resource-exhausted" || message.includes("RESOURCE_EXHAUSTED");
}

export async function adminSignInAction(pin: string) {
  try {
    let adminPin: string;
    try {
      const settings = await getSettingsStrict();
      adminPin = settings.adminPin;
    } catch (error) {
      // Firestore quota or a missing/misconfigured credential can block strict
      // reads; fall back to the configured/default PIN so admin can still sign in.
      console.error("adminSignInAction: settings read failed, using fallback PIN", error);
      adminPin = process.env.OLASCO_ADMIN_PIN?.trim() || "2026";
    }

    const expected = Buffer.from(adminPin);
    const supplied = Buffer.from(pin.trim());
    const valid =
      expected.length === supplied.length && timingSafeEqual(expected, supplied);

    if (!valid) return { ok: false as const, error: "That PIN is not correct." };

    await setSession({ uid: "u_admin", role: "admin", name: "Olasco Admin" });
    return { ok: true as const, redirectTo: "/admin" };
  } catch (error) {
    console.error("adminSignInAction failed", error);
    return { ok: false as const, error: "Could not sign in right now. Please try again." };
  }
}

/** Heartbeat from the admin page: refresh the idle deadline only while the
 *  user is present and active. A stale session cannot be revived. */
export async function touchAdminSession() {
  const session = await getSession();
  if (!session) return { ok: false as const };
  await setSession({
    uid: session.uid,
    role: session.role,
    name: session.name,
  });
  return { ok: true as const };
}

/** Used by the idle/away watchdog to lock the office immediately. */
export async function adminLockAction() {
  await clearSession();
  return { ok: true as const };
}

export async function adminSignOutAction() {
  await clearSession();
  redirect("/admin/login");
}
