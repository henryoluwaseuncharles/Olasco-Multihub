"use server";

import { FieldValue } from "firebase-admin/firestore";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  MAX_CATALOG_IMAGE_BYTES,
  MAX_PRODUCT_GALLERY_IMAGES,
  MAX_PRODUCT_GALLERY_TOTAL_BYTES,
} from "@/lib/image";
import { COLLECTIONS, getFirestoreDb, newId, SETTINGS_DOC } from "@/lib/firebase";
import { clearAllOrders } from "@/lib/seed";
import { isFinal, nextStatus, type OrderType, type Settings } from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };

const text = (value: unknown) => String(value ?? "").trim();
const money = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
};

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/sitemap.xml");
}

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => ({ ok: true });

function validateCatalogImage(value: unknown, maxBytes = MAX_CATALOG_IMAGE_BYTES) {
  const image = text(value) || null;
  if (!image) return { ok: true as const, image };

  // Allow hosted image URLs (Vercel Blob / external). This avoids embedding
  // large base64 payloads in server-rendered pages.
  if (/^https:\/\//i.test(image)) return { ok: true as const, image };

  if (!image.startsWith("data:")) return { ok: false as const, error: "Choose a valid image." };

  // WebP is preferred; JPEG/PNG cover browsers with no WebP encoder.
  const match = /^data:image\/(?:webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) return { ok: false as const, error: "Choose a valid compressed image." };

  const payload = match[1];
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  const byteLength = Math.floor((payload.length * 3) / 4) - padding;
  if (byteLength > maxBytes) {
    return {
      ok: false as const,
      error: `Images must be ${Math.round(maxBytes / 1024)} KB or smaller after compression.`,
    };
  }

  return { ok: true as const, image };
}

type OrderDoc = {
  type: OrderType;
  status: string;
  items?: { productId?: string | null; qty: number; name?: string }[];
};

async function findOrder(orderNo: string) {
  const snap = await getFirestoreDb()
    .collection(COLLECTIONS.orders)
    .where("orderNo", "==", orderNo)
    .limit(1)
    .get();
  if (snap.empty) return undefined;
  const doc = snap.docs[0];
  return { ref: doc.ref, id: doc.id, data: doc.data() as OrderDoc };
}

const historyEntry = (status: string, note?: string | null) => ({
  id: newId("h"),
  status,
  note: note ?? null,
  createdAt: Date.now(),
});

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
  const imageResult = validateCatalogImage(input.image);
  if (!imageResult.ok) return fail(imageResult.error);
  const image = imageResult.image;

  const db = getFirestoreDb();
  const collection = db.collection(COLLECTIONS.vendors);
  if (input.id) {
    await collection.doc(input.id).update({ name, cuisine, eta, emoji, image });
  } else {
    const snap = await collection.get();
    const sort = snap.docs.reduce((max, doc) => Math.max(max, Number(doc.get("sort") ?? 0)), 0) + 1;
    await collection.doc(newId("v")).set({
      name,
      cuisine,
      eta,
      rating: 4.5,
      emoji,
      image,
      isOpen: 1,
      sort,
    });
  }
  refresh();
  return ok();
}

export async function toggleVendor(id: string, isOpen?: number): Promise<Result> {
  await requireAdmin();
  const ref = getFirestoreDb().collection(COLLECTIONS.vendors).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return fail("Restaurant not found.");
  const current = Number(snap.get("isOpen") ?? 1) === 1 ? 1 : 0;
  const next = isOpen === 0 || isOpen === 1 ? isOpen : current === 1 ? 0 : 1;
  await ref.update({ isOpen: next });
  refresh();
  return ok();
}

export async function deleteVendor(id: string): Promise<Result> {
  await requireAdmin();
  const db = getFirestoreDb();
  const items = await db.collection(COLLECTIONS.menuItems).where("vendorId", "==", id).get();
  const batch = db.batch();
  for (const doc of items.docs) batch.delete(doc.ref);
  batch.delete(db.collection(COLLECTIONS.vendors).doc(id));
  await batch.commit();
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
  const description = text(input.description);

  const db = getFirestoreDb();
  const collection = db.collection(COLLECTIONS.menuItems);
  if (input.id) {
    await collection.doc(input.id).update({ name, description: description || null, price });
  } else {
    const snap = await collection.where("vendorId", "==", input.vendorId).get();
    const sort = snap.docs.reduce((max, doc) => Math.max(max, Number(doc.get("sort") ?? 0)), 0) + 1;
    await collection.doc(newId("m")).set({
      vendorId: input.vendorId,
      name,
      description: description || null,
      price,
      isAvailable: 1,
      sort,
    });
  }
  refresh();
  return ok();
}

export async function toggleMenuItem(id: string, isAvailable?: number): Promise<Result> {
  await requireAdmin();
  const ref = getFirestoreDb().collection(COLLECTIONS.menuItems).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return fail("Item not found.");
  const current = Number(snap.get("isAvailable") ?? 1) === 1 ? 1 : 0;
  const next =
    isAvailable === 0 || isAvailable === 1 ? isAvailable : current === 1 ? 0 : 1;
  await ref.update({ isAvailable: next });
  refresh();
  return ok();
}

export async function deleteMenuItem(id: string): Promise<Result> {
  await requireAdmin();
  await getFirestoreDb().collection(COLLECTIONS.menuItems).doc(id).delete();
  refresh();
  return ok();
}

/* ------------------------------ products ------------------------------ */

function encodedImageBytes(image: string): number {
  const payload = /^data:image\/(?:webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image)?.[1];
  if (!payload) return 0;
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return Math.floor((payload.length * 3) / 4) - padding;
}

export async function saveProduct(input: {
  id?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
  image: string | null;
  images?: string[];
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

  const requested = Array.isArray(input.images)
    ? input.images
    : input.image
      ? [input.image]
      : [];
  const images: string[] = [];
  let totalBytes = 0;
  for (const value of requested.slice(0, MAX_PRODUCT_GALLERY_IMAGES)) {
    const result = validateCatalogImage(value);
    if (!result.ok) return fail(result.error);
    if (!result.image) continue;
    totalBytes += encodedImageBytes(result.image);
    if (totalBytes > MAX_PRODUCT_GALLERY_TOTAL_BYTES) {
      return fail("Appliance photos are too large in total. Use fewer or smaller photos.");
    }
    images.push(result.image);
  }
  const image = images[0] ?? null;

  const db = getFirestoreDb();
  const collection = db.collection(COLLECTIONS.products);
  if (input.id) {
    await collection.doc(input.id).update({
      name,
      category,
      price,
      stock,
      emoji,
      image,
      images,
      description: description || null,
    });
  } else {
    const snap = await collection.get();
    const sort = snap.docs.reduce((max, doc) => Math.max(max, Number(doc.get("sort") ?? 0)), 0) + 1;
    await collection.doc(newId("p")).set({
      name,
      category,
      price,
      stock,
      emoji,
      image,
      images,
      description: description || null,
      sort,
    });
  }
  refresh();
  return ok();
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  await getFirestoreDb().collection(COLLECTIONS.products).doc(id).delete();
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

  const collection = getFirestoreDb().collection(COLLECTIONS.riders);
  if (input.id) {
    await collection.doc(input.id).update({ name, phone, vehicle, status });
  } else {
    await collection.doc(newId("r")).set({ name, phone, vehicle, status, createdAt: Date.now() });
  }
  refresh();
  return ok();
}

export async function setRiderStatus(id: string, status: string): Promise<Result> {
  await requireAdmin();
  if (!["available", "busy", "offline"].includes(status)) return fail("Unknown rider status.");
  await getFirestoreDb().collection(COLLECTIONS.riders).doc(id).update({ status });
  refresh();
  return ok();
}

export async function deleteRider(id: string): Promise<Result> {
  await requireAdmin();
  const active = await getFirestoreDb()
    .collection(COLLECTIONS.orders)
    .where("riderId", "==", id)
    .get();
  const jobs = active.docs.filter((doc) => !isFinal(String(doc.get("status")))).length;
  if (jobs > 0) return fail("This rider still has active jobs. Reassign them first.");
  await getFirestoreDb().collection(COLLECTIONS.riders).doc(id).delete();
  refresh();
  return ok();
}

/* ------------------------------- orders ------------------------------- */

export async function advanceOrder(orderNo: string): Promise<Result> {
  await requireAdmin();
  const order = await findOrder(orderNo);
  if (!order) return fail("Order not found.");
  if (isFinal(order.data.status)) return fail("This order is already closed.");

  const next = nextStatus(order.data.type, order.data.status);
  if (!next) return fail("No further status for this order.");

  const db = getFirestoreDb();

  if (order.data.type === "appliance" && order.data.status === "New" && next === "Confirmed") {
    const items = (order.data.items ?? []).filter((item) => item.productId);
    for (const item of items) {
      const productSnap = await db.collection(COLLECTIONS.products).doc(String(item.productId)).get();
      if (!productSnap.exists) continue;
      if (Number(productSnap.get("stock") ?? 0) < item.qty) {
        return fail(
          `${String(productSnap.get("name"))} is out of stock. Update the catalogue or cancel the order.`,
        );
      }
    }
    const batch = db.batch();
    for (const item of items) {
      batch.update(db.collection(COLLECTIONS.products).doc(String(item.productId)), {
        stock: FieldValue.increment(-item.qty),
      });
    }
    await batch.commit();
  }

  await order.ref.update({
    status: next,
    updatedAt: Date.now(),
    ...(next === "Delivered" ? { isPaid: 1 } : {}),
    history: FieldValue.arrayUnion(historyEntry(next)),
  });
  refresh();
  return ok();
}

export async function cancelOrderAdmin(orderNo: string, reason?: string): Promise<Result> {
  await requireAdmin();
  const order = await findOrder(orderNo);
  if (!order) return fail("Order not found.");
  if (order.data.status === "Delivered") return fail("Delivered orders cannot be cancelled.");
  if (order.data.status === "Cancelled") return fail("This order is already cancelled.");

  const db = getFirestoreDb();

  if (order.data.type === "appliance" && order.data.status !== "New") {
    const items = (order.data.items ?? []).filter((item) => item.productId);
    const batch = db.batch();
    for (const item of items) {
      batch.update(db.collection(COLLECTIONS.products).doc(String(item.productId)), {
        stock: FieldValue.increment(item.qty),
      });
    }
    await batch.commit();
  }

  await order.ref.update({
    status: "Cancelled",
    updatedAt: Date.now(),
    history: FieldValue.arrayUnion(historyEntry("Cancelled", text(reason) || "Cancelled by admin")),
  });
  refresh();
  return ok();
}

export async function markOrderPaid(orderNo: string): Promise<Result> {
  await requireAdmin();
  const order = await findOrder(orderNo);
  if (!order) return fail("Order not found.");
  await order.ref.update({
    isPaid: 1,
    updatedAt: Date.now(),
    history: FieldValue.arrayUnion(historyEntry("Payment received", "Marked as paid by admin")),
  });
  refresh();
  return ok();
}

export async function assignRider(orderNo: string, riderId: string): Promise<Result> {
  await requireAdmin();
  const db = getFirestoreDb();
  const order = await findOrder(orderNo);
  if (!order) return fail("Order not found.");

  let riderName: string | null = null;
  if (riderId) {
    const riderSnap = await db.collection(COLLECTIONS.riders).doc(riderId).get();
    if (riderSnap.exists) riderName = String(riderSnap.get("name") ?? "");
  }

  const update: Record<string, unknown> = { riderId: riderId || null, updatedAt: Date.now() };

  if (order.data.type === "parcel" && order.data.status === "New" && riderId) {
    update.status = "Rider assigned";
    update.history = FieldValue.arrayUnion(
      historyEntry("Rider assigned", riderName ? `Assigned to ${riderName}` : undefined),
    );
  }

  await order.ref.update(update);
  refresh();
  return ok();
}

/* ------------------------------ settings ------------------------------ */

export async function saveSettings(
  input: Pick<Settings, "whatsapp" | "businessAddress" | "adminPin">,
): Promise<Result> {
  await requireAdmin();
  const pin = text(input.adminPin ?? "");
  if (pin.length < 4) return fail("Admin PIN must be at least 4 characters.");

  await getFirestoreDb()
    .collection(COLLECTIONS.settings)
    .doc(SETTINGS_DOC)
    .set(
      {
        whatsapp: text(input.whatsapp),
        businessAddress: text(input.businessAddress),
        adminPin: pin,
      },
      { merge: true },
    );

  refresh();
  return ok();
}

export async function clearOrders(): Promise<Result> {
  await requireAdmin();
  await clearAllOrders();
  refresh();
  return ok();
}

function dataUrlToBuffer(dataUrl: string): { buffer: Buffer; contentType: string; ext: string } | null {
  const match = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) return null;
  const contentType = match[1];
  const ext = contentType === "image/png" ? "png" : contentType === "image/jpeg" ? "jpg" : "webp";
  return { buffer: Buffer.from(match[2], "base64"), contentType, ext };
}

async function uploadDataUrlToBlob(dataUrl: string, name: string): Promise<string | null> {
  const parsed = dataUrlToBuffer(dataUrl);
  if (!parsed) return null;
  const pathname = `olasco/migrated-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${name}.${parsed.ext}`;
  const blob = await put(pathname, parsed.buffer, {
    access: "public",
    contentType: parsed.contentType,
    addRandomSuffix: false,
  });
  return blob.url;
}

export async function migrateCatalogImagesToBlob(): Promise<Result & { migrated?: number }> {
  await requireAdmin();
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return fail("Image storage is not configured. Add BLOB_READ_WRITE_TOKEN in Vercel first.");
  }
  const db = getFirestoreDb();
  let migrated = 0;

  const vendors = await db.collection(COLLECTIONS.vendors).get();
  for (const doc of vendors.docs) {
    const image = String(doc.get("image") ?? "");
    if (!image.startsWith("data:")) continue;
    const url = await uploadDataUrlToBlob(image, `vendor-${doc.id}`);
    if (!url) continue;
    await doc.ref.update({ image: url });
    migrated += 1;
  }

  const products = await db.collection(COLLECTIONS.products).get();
  for (const doc of products.docs) {
    const data = doc.data() as Record<string, unknown>;
    const rawImages = Array.isArray(data.images) ? (data.images as unknown[]) : [];
    const single = typeof data.image === "string" ? data.image : "";
    const source = rawImages.length ? rawImages.filter((v): v is string => typeof v === "string") : single ? [single] : [];
    if (!source.some((v) => v.startsWith("data:"))) continue;
    const images: string[] = [];
    for (let i = 0; i < source.length; i++) {
      const value = source[i];
      if (!value.startsWith("data:")) { images.push(value); continue; }
      const url = await uploadDataUrlToBlob(value, `product-${doc.id}-${i}`);
      images.push(url ?? value);
      if (url) migrated += 1;
    }
    await doc.ref.update({ images, image: images[0] ?? null });
  }

  refresh();
  return { ok: true, migrated };
}
