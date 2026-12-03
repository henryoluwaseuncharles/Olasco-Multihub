"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { clearSession, getSession, setSession } from "@/lib/auth";
import { getSettingsStrict } from "@/lib/data";

export async function adminSignInAction(pin: string) {
  const settings = await getSettingsStrict();
  const expected = Buffer.from(settings.adminPin);
  const supplied = Buffer.from(pin.trim());
  const valid =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!valid) return { ok: false as const, error: "That PIN is not correct." };

  await setSession({ uid: "u_admin", role: "admin", name: "Olasco Admin" });
  return { ok: true as const, redirectTo: "/admin" };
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
