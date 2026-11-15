"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { clearSession, setSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export async function adminSignInAction(pin: string) {
  const settings = await getSettings();
  const expected = Buffer.from(settings.adminPin);
  const supplied = Buffer.from(pin.trim());
  const valid =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!valid) return { ok: false as const, error: "That PIN is not correct." };

  await setSession({ uid: "u_admin", role: "admin", name: "Olasco Admin" });
  return { ok: true as const, redirectTo: "/admin" };
}

export async function adminSignOutAction() {
  await clearSession();
  redirect("/admin/login");
}
