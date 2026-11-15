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
function buildApp(): App {
  const existing = getApps();
  if (existing.length > 0) return existing[0];

  const projectId =
    process.env.FIREBASE_PROJECT_ID ??
    process.env.GCLOUD_PROJECT ??
    process.env.GOOGLE_CLOUD_PROJECT;

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  }

  return initializeApp(projectId ? { projectId } : undefined);
}

let cachedApp: App | null = null;
let cachedDb: Firestore | null = null;

export function firebaseApp(): App {
  if (!cachedApp) cachedApp = buildApp();
  return cachedApp;
}

export function getFirestoreDb(): Firestore {
  if (!cachedDb) {
    cachedDb = getFirestore(firebaseApp());
    cachedDb.settings({ ignoreUndefinedProperties: true });
  }
  return cachedDb;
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
