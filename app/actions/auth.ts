"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { clearSession, setSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/data";

export async function adminSignInAction(pin: string) {
  const settings = getSettings();
  const expected = Buffer.from(settings.adminPin);
  const supplied = Buffer.from(pin.trim());
  const valid =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!valid) return { ok: false as const, error: "That PIN is not correct." };

  getDb()
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, phone, role, address, created_at) VALUES ('u_admin', 'Olasco Admin', '08000000001', 'admin', NULL, ?)",
    )
    .run(Date.now());

  await setSession({ uid: "u_admin", role: "admin", name: "Olasco Admin" });
  return { ok: true as const, redirectTo: "/admin" };
}

export async function adminSignOutAction() {
  await clearSession();
  redirect("/admin/login");
}
