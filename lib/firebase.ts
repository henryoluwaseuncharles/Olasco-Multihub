import { randomUUID } from "node:crypto";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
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
  try {
    const json = JSON.parse(raw) as {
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
    // Not JSON — ignore and fall back to other credential sources.
  }
  return null;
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
  return initializeApp(projectId ? { projectId } : undefined);
}

let cachedApp: App | null = null;
let cachedDb: Firestore | null = null;
let cachedAuth: Auth | null = null;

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

export function getFirebaseAuth(): Auth {
  if (!cachedAuth) cachedAuth = getAuth(firebaseApp());
  return cachedAuth;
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
