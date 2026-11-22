import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_IDLE_MS } from "./idle";

export { ADMIN_IDLE_MS };

const COOKIE = "olasco_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export type Session = { uid: string; role: "admin"; name: string; lastActive: number };

let devSecret: string | null = null;

function secret(): string {
  const fromEnv = process.env.OLASCO_SECRET;
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "OLASCO_SECRET must be set in production — it signs the admin session cookie.",
    );
  }
  if (!devSecret) devSecret = randomBytes(32).toString("hex");
  return devSecret;
}

const sign = (payload: string) =>
  createHmac("sha256", secret()).update(payload).digest("base64url");

export function createToken(session: Session) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readToken(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (!session?.uid || session.role !== "admin") return null;
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const session = readToken(store.get(COOKIE)?.value);
  if (!session) return null;
  if (!session.lastActive || Date.now() - session.lastActive > ADMIN_IDLE_MS) return null;
  return session;
}

export async function isAdmin() {
  const session = await getSession();
  return session?.role === "admin";
}

export async function requireAdmin() {
  if (await isAdmin()) return;
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  // A signed but expired cookie means the office locked itself, not that
  // nobody was ever signed in — send that user to the same login with a notice.
  const wasSignedIn = Boolean(raw && readToken(raw));
  redirect(wasSignedIn ? "/admin/login?locked=1" : "/admin/login");
}

export async function setSession(session: Omit<Session, "lastActive">) {
  const store = await cookies();
  store.set(COOKIE, createToken({ ...session, lastActive: Date.now() }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}
