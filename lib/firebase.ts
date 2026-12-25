import { randomUUID } from "node:crypto";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Firebase Admin initialisation.
 *
 * Credentials, in order of preference:
 *   1. FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY (service account)
 *   2. GOOGLE_APPLICATION_CREDENTIALS (path to a service account JSON)
 *   3. Application Default Credentials (used automatically on Firebase App Hosting / Cloud Run)
 *
 * For local development set FIRESTORE_EMULATOR_HOST (e.g. localhost:8080) and the
 * SDK connects to the emulator without any credentials.
 */
function parseServiceAccount(raw: string | undefined) {
  if (!raw) return null;
  const candidates = [raw.trim()];

  if (raw.trim().startsWith('"')) {
    try {
      candidates.push(JSON.parse(raw.trim()) as string);
    } catch {
      // Continue to the other credential formats.
    }
  }

  try {
    candidates.push(
      Buffer.from(raw.trim().replace(/\s/g, ""), "base64").toString("utf8"),
    );
  } catch {
    // Continue to direct JSON parsing.
  }

  for (const candidate of candidates) {
    try {
      const json = JSON.parse(candidate) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };
      if (json.project_id && json.client_email && json.private_key) {
        return {
          projectId: json.project_id,
          clientEmail: json.client_email,
          privateKey: json.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // Try the next supported format.
    }
  }
  return null;
}

/** True when a usable credential source is configured. The data layer uses this
 *  to avoid prerendering pages during a build that cannot reach Firestore. */
export function hasFirebaseCredentials(): boolean {
  if (
    parseServiceAccount(
      process.env.FIREBASE_SERVICE_ACCOUNT ?? process.env.FIREBASE_SERVICE_ACCOUNT_KEY,
    )
  ) {
    return true;
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ??
    process.env.GCLOUD_PROJECT ??
    process.env.GOOGLE_CLOUD_PROJECT;

  if (projectId && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    return true;
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIRESTORE_EMULATOR_HOST) {
    return true;
  }
  return Boolean(projectId);
}

function buildApp(): App {
  const existing = getApps();
  if (existing.length > 0) return existing[0];

  // 1. A single JSON service-account blob (easiest to set on Vercel).
  const fromJson = parseServiceAccount(
    process.env.FIREBASE_SERVICE_ACCOUNT ?? process.env.FIREBASE_SERVICE_ACCOUNT_KEY,
  );
  if (fromJson) {
    return initializeApp({
      credential: cert(fromJson),
      projectId: fromJson.projectId,
    });
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ??
    process.env.GCLOUD_PROJECT ??
    process.env.GOOGLE_CLOUD_PROJECT;

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  // 2. Separate credential variables.
  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  }

  // 3. Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS, the
  //    Firestore emulator, or the platform's metadata server).
  if (
    !projectId &&
    !process.env.GOOGLE_APPLICATION_CREDENTIALS &&
    !process.env.FIRESTORE_EMULATOR_HOST
  ) {
    throw new Error(
      "Firebase credentials are not configured. Set FIREBASE_SERVICE_ACCOUNT (or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY) in the environment.",
    );
  }
  return initializeApp(projectId ? { projectId } : undefined);
}

let cachedApp: App | null = null;

// Next.js can load this module in more than one bundle inside the same process,
// so keep the Firestore handle on globalThis to avoid calling settings() twice.
declare global {
  // eslint-disable-next-line no-var
  var __olascoFirestoreDb: Firestore | undefined;
}

export function firebaseApp(): App {
  if (!cachedApp) cachedApp = buildApp();
  return cachedApp;
}

export function getFirestoreDb(): Firestore {
  if (globalThis.__olascoFirestoreDb) return globalThis.__olascoFirestoreDb;
  const db = getFirestore(firebaseApp());
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch (error) {
    // Another bundle in the same process already configured the shared client.
    if (!(error instanceof Error) || !/already been initialized/i.test(error.message)) {
      throw error;
    }
  }
  globalThis.__olascoFirestoreDb = db;
  return db;
}

export const COLLECTIONS = {
  settings: "settings",
  users: "users",
  vendors: "vendors",
  menuItems: "menuItems",
  products: "products",
  riders: "riders",
  orders: "orders",
} as const;

/** Document id for the single settings document. */
export const SETTINGS_DOC = "main";

export const newId = (prefix: string) => `${prefix}_${randomUUID().slice(0, 8)}`;
