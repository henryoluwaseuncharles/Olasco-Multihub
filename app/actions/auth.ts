"use server";

import { redirect } from "next/navigation";
import { clearSession, getSession, setSession } from "@/lib/auth";
import { getFirebaseAuth } from "@/lib/firebase";

function isAllowedAdmin(email: string | undefined, adminClaim: unknown) {
  if (adminClaim === true) return true;
  const allow = (process.env.OLASCO_ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (allow.length > 0) return !!email && allow.includes(email.toLowerCase());
  // If no allowlist is configured, any authenticated Firebase user is treated as admin.
  return true;
}

export async function adminSignInAction(idToken: string) {
  try {
    const decoded = await getFirebaseAuth().verifyIdToken(idToken, true);
    const email = decoded.email?.trim().toLowerCase();
    if (!isAllowedAdmin(email, decoded.admin)) {
      return { ok: false as const, error: "This account does not have admin access." };
    }
    await setSession({
      uid: decoded.uid,
      role: "admin",
      name: decoded.name || email || "Olasco Admin",
    });
    return { ok: true as const, redirectTo: "/admin" };
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    const message = String(error instanceof Error ? error.message : error);
    console.error("adminSignInAction failed", code, message);
    if (code.startsWith("auth/")) {
      return { ok: false as const, error: "Sign-in failed. Please check your account and try again." };
    }
    return { ok: false as const, error: `Could not sign in (${code || "unknown"}). Please refresh and try again.` };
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
