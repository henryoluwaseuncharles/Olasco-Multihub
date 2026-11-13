import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedDatabase } from "./seed";

const globalForDb = globalThis as unknown as { __olascoDb?: DatabaseSync };

export function databaseFile(): string {
  return process.env.OLASCO_DB_PATH ?? path.join(process.cwd(), "data", "olasco.db");
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL UNIQUE,
  email      TEXT,
  role       TEXT NOT NULL DEFAULT 'customer',
  address    TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vendors (
  id       TEXT PRIMARY KEY,
  name     TEXT NOT NULL,
  cuisine  TEXT NOT NULL,
  eta      TEXT NOT NULL DEFAULT '25-35',
  rating   REAL NOT NULL DEFAULT 4.5,
  emoji    TEXT NOT NULL DEFAULT '🍽️',
  image    TEXT,
  is_open  INTEGER NOT NULL DEFAULT 1,
  sort     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS menu_items (
  id           TEXT PRIMARY KEY,
  vendor_id    TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  price        INTEGER NOT NULL,
  is_available INTEGER NOT NULL DEFAULT 1,
  sort         INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  price       INTEGER NOT NULL,
  stock       INTEGER NOT NULL DEFAULT 0,
  emoji       TEXT NOT NULL DEFAULT '📦',
  description TEXT,
  sort        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS riders (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  vehicle    TEXT NOT NULL DEFAULT 'Motorbike',
  status     TEXT NOT NULL DEFAULT 'available',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id               TEXT PRIMARY KEY,
  order_no         TEXT NOT NULL UNIQUE,
  type             TEXT NOT NULL,
  customer_id      TEXT REFERENCES users(id),
  customer_name    TEXT NOT NULL,
  customer_phone   TEXT NOT NULL,
  customer_address TEXT,
  vendor_id        TEXT REFERENCES vendors(id),
  rider_id         TEXT REFERENCES riders(id),
  status           TEXT NOT NULL,
  pay_method       TEXT NOT NULL,
  is_paid          INTEGER NOT NULL DEFAULT 0,
  subtotal         INTEGER NOT NULL DEFAULT 0,
  fee              INTEGER NOT NULL DEFAULT 0,
  total            INTEGER NOT NULL DEFAULT 0,
  delivery_fee     INTEGER NOT NULL DEFAULT 0,
  service_fee      INTEGER NOT NULL DEFAULT 0,
  pickup_address   TEXT,
  dropoff_address  TEXT,
  sender_phone     TEXT,
  receiver_name    TEXT,
  receiver_phone   TEXT,
  note             TEXT,
  order_mode       TEXT,
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id           TEXT PRIMARY KEY,
  order_id     TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id TEXT,
  product_id   TEXT,
  name         TEXT NOT NULL,
  qty          INTEGER NOT NULL DEFAULT 1,
  price        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS order_history (
  id         TEXT PRIMARY KEY,
  order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_history_order ON order_history(order_id);
CREATE INDEX IF NOT EXISTS idx_menu_vendor ON menu_items(vendor_id);
`;

export function getDb(): DatabaseSync {
  if (globalForDb.__olascoDb) return globalForDb.__olascoDb;

  const file = databaseFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  try {
    db.exec("ALTER TABLE vendors ADD COLUMN image TEXT");
  } catch {
    /* already exists */
  }
  seedDatabase(db);

  globalForDb.__olascoDb = db;
  return db;
}

export const newId = (prefix: string) => `${prefix}_${randomUUID().slice(0, 8)}`;

/** Next order number, e.g. OLA-1045. */
export function nextOrderNo(db = getDb()): string {
  const row = db
    .prepare(
      "SELECT MAX(CAST(SUBSTR(order_no, 5) AS INTEGER)) AS n FROM orders WHERE order_no LIKE 'OLA-%'",
    )
    .get() as { n: number | null } | undefined;
  return `OLA-${(row?.n ?? 1040) + 1}`;
}

/** Wipes demo/transaction data but keeps the catalogue and settings. */
export function resetDemoData() {
  const db = getDb();
  db.exec("DELETE FROM order_history; DELETE FROM order_items; DELETE FROM orders;");
  seedDatabase(db, { ordersOnly: true });
}
