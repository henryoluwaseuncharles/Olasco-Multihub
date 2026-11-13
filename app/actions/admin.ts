"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDb, newId, resetDemoData } from "@/lib/db";
import { isFinal, nextStatus, type OrderType } from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };

const text = (value: unknown) => String(value ?? "").trim();
const money = (value: unknown) => Math.max(0, Math.round(Number(value) || 0));

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => ({ ok: true });

/* ------------------------------- vendors ------------------------------- */

export async function saveVendor(input: {
  id?: string;
  name: string;
  cuisine: string;
  eta: string;
  emoji: string;
  image?: string;
}): Promise<Result> {
  await requireAdmin();
  const name = text(input.name);
  if (name.length < 2) return fail("Add a restaurant name.");
  const cuisine = text(input.cuisine) || "Local";
  const eta = text(input.eta) || "25-35";
  const emoji = text(input.emoji) || "🍽️";
  const image = text(input.image) || null;

  const db = getDb();
  if (input.id) {
    db.prepare("UPDATE vendors SET name = ?, cuisine = ?, eta = ?, emoji = ?, image = ? WHERE id = ?").run(
      name,
      cuisine,
      eta,
      emoji,
      image,
      input.id,
    );
  } else {
    const sort =
      ((db.prepare("SELECT MAX(sort) AS s FROM vendors").get() as { s: number | null }).s ?? 0) + 1;
    db.prepare(
      "INSERT INTO vendors (id, name, cuisine, eta, rating, emoji, image, is_open, sort) VALUES (?, ?, ?, ?, 4.5, ?, ?, 1, ?)",
    ).run(newId("v"), name, cuisine, eta, emoji, image, sort);
  }
  refresh();
  return ok();
}

export async function toggleVendor(id: string): Promise<Result> {
  await requireAdmin();
  getDb().prepare("UPDATE vendors SET is_open = CASE is_open WHEN 1 THEN 0 ELSE 1 END WHERE id = ?").run(id);
  refresh();
  return ok();
}

export async function deleteVendor(id: string): Promise<Result> {
  await requireAdmin();
  getDb().prepare("DELETE FROM vendors WHERE id = ?").run(id);
  refresh();
  return ok();
}

export async function saveMenuItem(input: {
  id?: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
}): Promise<Result> {
  await requireAdmin();
  const name = text(input.name);
  if (name.length < 2) return fail("Add an item name.");
  const price = money(input.price);
  if (price < 1) return fail("Add a price for this item.");
  const description = text(input.description);

  const db = getDb();
  if (input.id) {
    db.prepare("UPDATE menu_items SET name = ?, description = ?, price = ? WHERE id = ?").run(
      name,
      description || null,
      price,
      input.id,
    );
  } else {
    const sort =
      ((db.prepare("SELECT MAX(sort) AS s FROM menu_items WHERE vendor_id = ?").get(input.vendorId) as {
        s: number | null;
      }).s ?? 0) + 1;
    db.prepare(
      "INSERT INTO menu_items (id, vendor_id, name, description, price, is_available, sort) VALUES (?, ?, ?, ?, ?, 1, ?)",
    ).run(newId("m"), input.vendorId, name, description || null, price, sort);
  }
  refresh();
  return ok();
}

export async function toggleMenuItem(id: string): Promise<Result> {
  await requireAdmin();
  getDb()
    .prepare("UPDATE menu_items SET is_available = CASE is_available WHEN 1 THEN 0 ELSE 1 END WHERE id = ?")
    .run(id);
  refresh();
  return ok();
}

export async function deleteMenuItem(id: string): Promise<Result> {
  await requireAdmin();
  getDb().prepare("DELETE FROM menu_items WHERE id = ?").run(id);
  refresh();
  return ok();
}

/* ------------------------------ products ------------------------------ */

export async function saveProduct(input: {
  id?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
  description: string;
}): Promise<Result> {
  await requireAdmin();
  const name = text(input.name);
  if (name.length < 2) return fail("Add a product name.");
  const price = money(input.price);
  if (price < 1) return fail("Add a price for this product.");
  const stock = money(input.stock);
  const category = text(input.category) || "Others";
  const emoji = text(input.emoji) || "📦";
  const description = text(input.description);

  const db = getDb();
  if (input.id) {
    db.prepare(
      "UPDATE products SET name = ?, category = ?, price = ?, stock = ?, emoji = ?, description = ? WHERE id = ?",
    ).run(name, category, price, stock, emoji, description || null, input.id);
  } else {
    const sort =
      ((db.prepare("SELECT MAX(sort) AS s FROM products").get() as { s: number | null }).s ?? 0) + 1;
    db.prepare(
      "INSERT INTO products (id, name, category, price, stock, emoji, description, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(newId("p"), name, category, price, stock, emoji, description || null, sort);
  }
  refresh();
  return ok();
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  refresh();
  return ok();
}

/* ------------------------------- riders ------------------------------- */

export async function saveRider(input: {
  id?: string;
  name: string;
  phone: string;
  vehicle: string;
  status?: string;
}): Promise<Result> {
  await requireAdmin();
  const name = text(input.name);
  const phone = text(input.phone);
  if (name.length < 2) return fail("Add the rider's name.");
  if (phone.replace(/\D/g, "").length < 7) return fail("Add a valid phone number.");
  const vehicle = text(input.vehicle) || "Motorbike";
  const status = ["available", "busy", "offline"].includes(text(input.status))
    ? text(input.status)
    : "available";

  const db = getDb();
  if (input.id) {
    db.prepare("UPDATE riders SET name = ?, phone = ?, vehicle = ?, status = ? WHERE id = ?").run(
      name,
      phone,
      vehicle,
      status,
      input.id,
    );
  } else {
    db.prepare(
      "INSERT INTO riders (id, name, phone, vehicle, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(newId("r"), name, phone, vehicle, status, Date.now());
  }
  refresh();
  return ok();
}

export async function setRiderStatus(id: string, status: string): Promise<Result> {
  await requireAdmin();
  if (!["available", "busy", "offline"].includes(status)) return fail("Unknown rider status.");
  getDb().prepare("UPDATE riders SET status = ? WHERE id = ?").run(status, id);
  refresh();
  return ok();
}

export async function deleteRider(id: string): Promise<Result> {
  await requireAdmin();
  const jobs = getDb()
    .prepare(
      "SELECT COUNT(*) AS c FROM orders WHERE rider_id = ? AND status NOT IN ('Delivered', 'Cancelled')",
    )
    .get(id) as { c: number };
  if (jobs.c > 0) return fail("This rider still has active jobs. Reassign them first.");
  getDb().prepare("DELETE FROM riders WHERE id = ?").run(id);
  refresh();
  return ok();
}

/* ------------------------------- orders ------------------------------- */

function addHistory(orderId: string, status: string, note?: string) {
  getDb()
    .prepare(
      "INSERT INTO order_history (id, order_id, status, note, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(newId("h"), orderId, status, note ?? null, Date.now());
}

export async function advanceOrder(orderNo: string): Promise<Result> {
  await requireAdmin();
  const db = getDb();
  const order = db
    .prepare("SELECT id, type, status FROM orders WHERE order_no = ?")
    .get(orderNo) as { id: string; type: OrderType; status: string } | undefined;
  if (!order) return fail("Order not found.");
  if (isFinal(order.status)) return fail("This order is already closed.");

  const next = nextStatus(order.type, order.status);
  if (!next) return fail("No further status for this order.");

  if (order.type === "appliance" && order.status === "New" && next === "Confirmed") {
    const items = db
      .prepare("SELECT product_id AS productId, qty FROM order_items WHERE order_id = ? AND product_id IS NOT NULL")
      .all(order.id) as { productId: string; qty: number }[];
    for (const item of items) {
      const product = db
        .prepare("SELECT name, stock FROM products WHERE id = ?")
        .get(item.productId) as { name: string; stock: number } | undefined;
      if (!product) continue;
      if (product.stock < item.qty) {
        return fail(`${product.name} is out of stock. Update the catalogue or cancel the order.`);
      }
    }
    for (const item of items) {
      db.prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?").run(
        item.qty,
        item.productId,
      );
    }
  }

  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(next, Date.now(), order.id);
  if (next === "Delivered") {
    db.prepare("UPDATE orders SET is_paid = 1 WHERE id = ?").run(order.id);
  }
  addHistory(order.id, next);
  refresh();
  return ok();
}

export async function cancelOrderAdmin(orderNo: string, reason?: string): Promise<Result> {
  await requireAdmin();
  const db = getDb();
  const order = db
    .prepare("SELECT id, type, status FROM orders WHERE order_no = ?")
    .get(orderNo) as { id: string; type: OrderType; status: string } | undefined;
  if (!order) return fail("Order not found.");
  if (order.status === "Delivered") return fail("Delivered orders cannot be cancelled.");
  if (order.status === "Cancelled") return fail("This order is already cancelled.");

  if (order.type === "appliance" && order.status !== "New") {
    const items = db
      .prepare("SELECT product_id AS productId, qty FROM order_items WHERE order_id = ? AND product_id IS NOT NULL")
      .all(order.id) as { productId: string; qty: number }[];
    for (const item of items) {
      db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(item.qty, item.productId);
    }
  }

  db.prepare("UPDATE orders SET status = 'Cancelled', updated_at = ? WHERE id = ?").run(
    Date.now(),
    order.id,
  );
  addHistory(order.id, "Cancelled", text(reason) || "Cancelled by admin");
  refresh();
  return ok();
}

export async function markOrderPaid(orderNo: string): Promise<Result> {
  await requireAdmin();
  const db = getDb();
  const order = db
    .prepare("SELECT id FROM orders WHERE order_no = ?")
    .get(orderNo) as { id: string } | undefined;
  if (!order) return fail("Order not found.");
  db.prepare("UPDATE orders SET is_paid = 1, updated_at = ? WHERE id = ?").run(Date.now(), order.id);
  addHistory(order.id, "Payment received", "Marked as paid by admin");
  refresh();
  return ok();
}

export async function assignRider(orderNo: string, riderId: string): Promise<Result> {
  await requireAdmin();
  const db = getDb();
  const order = db
    .prepare("SELECT id, type, status FROM orders WHERE order_no = ?")
    .get(orderNo) as { id: string; type: OrderType; status: string } | undefined;
  if (!order) return fail("Order not found.");

  const rider = riderId
    ? (db.prepare("SELECT id, name FROM riders WHERE id = ?").get(riderId) as
        | { id: string; name: string }
        | undefined)
    : undefined;

  db.prepare("UPDATE orders SET rider_id = ?, updated_at = ? WHERE id = ?").run(
    rider?.id ?? null,
    Date.now(),
    order.id,
  );

  if (order.type === "parcel" && order.status === "New" && rider) {
    db.prepare("UPDATE orders SET status = 'Rider assigned' WHERE id = ?").run(order.id);
    addHistory(order.id, "Rider assigned", `Assigned to ${rider.name}`);
  }
  refresh();
  return ok();
}

/* ------------------------------ settings ------------------------------ */

export async function saveSettings(input: Record<string, string | number>): Promise<Result> {
  await requireAdmin();
  const pin = text(input.adminPin ?? "");
  if (pin && pin.length < 4) return fail("Admin PIN must be at least 4 characters.");

  const numericKeys = [
    "baseFee",
    "serviceFeePct",
    "parcelSmall",
    "parcelMedium",
    "parcelLarge",
    "applianceDelivery",
    "pickupHandling",
  ];
  const textKeys = ["whatsapp", "phone", "businessAddress", "adminPin"];

  for (const [key, value] of Object.entries(input)) {
    if (!numericKeys.includes(key) && !textKeys.includes(key)) continue;
    const stored = numericKeys.includes(key) ? String(Math.max(0, Number(value) || 0)) : text(value);
    getDb()
      .prepare(
        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      )
      .run(key, stored);
  }

  refresh();
  return ok();
}

export async function resetDemo(): Promise<Result> {
  await requireAdmin();
  resetDemoData();
  refresh();
  return ok();
}
