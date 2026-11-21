"use server";

import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { COLLECTIONS, firebaseApp, getFirestoreDb, newId, SETTINGS_DOC } from "@/lib/firebase";
import { resetDemoData } from "@/lib/seed";
import { isFinal, nextStatus, type OrderType, type Settings } from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };

const text = (value: unknown) => String(value ?? "").trim();
const money = (value: unknown) => Math.max(0, Math.round(Number(value) || 0));

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => ({ ok: true });

export async function uploadAdminImage(formData: FormData) {
  await requireAdmin();
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: false as const, error: "Choose an image to upload." };
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return { ok: false as const, error: "Choose a JPG, PNG, or WebP image." };
  }
  if (file.size > 4 * 1024 * 1024) return { ok: false as const, error: "Images must be 4 MB or smaller." };

  const projectId = firebaseApp().options.projectId;
  const bucketName =
    process.env.FIREBASE_STORAGE_BUCKET?.trim() ||
    (projectId ? `${projectId}.firebasestorage.app` : undefined);
  if (!bucketName) {
    return {
      ok: false as const,
      error: "Image storage is not configured. Set FIREBASE_STORAGE_BUCKET to your Firebase Storage bucket.",
    };
  }

  const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
  const objectName = `admin-images/${randomUUID()}.${extension}`;
  const token = randomUUID();
  const bucket = getStorage(firebaseApp()).bucket(bucketName);
  try {
    await bucket.file(objectName).save(Buffer.from(await file.arrayBuffer()), {
      metadata: {
        contentType: file.type,
        cacheControl: "public, max-age=31536000, immutable",
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });
  } catch (error) {
    console.error("Admin image upload failed", error);
    return { ok: false as const, error: "Image upload failed. Check Firebase Storage access and try again." };
  }

  return {
    ok: true as const,
    url: `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket.name)}/o/${encodeURIComponent(objectName)}?alt=media&token=${token}`,
  };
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
  const image = text(input.image) || null;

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

export async function toggleVendor(id: string): Promise<Result> {
  await requireAdmin();
  const ref = getFirestoreDb().collection(COLLECTIONS.vendors).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return fail("Restaurant not found.");
  await ref.update({ isOpen: Number(snap.get("isOpen") ?? 1) === 1 ? 0 : 1 });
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
  if (price < 1) return fail("Add a price for this item.");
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

export async function toggleMenuItem(id: string): Promise<Result> {
  await requireAdmin();
  const ref = getFirestoreDb().collection(COLLECTIONS.menuItems).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return fail("Item not found.");
  await ref.update({ isAvailable: Number(snap.get("isAvailable") ?? 1) === 1 ? 0 : 1 });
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

export async function saveProduct(input: {
  id?: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
  image: string | null;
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

  const db = getFirestoreDb();
  const collection = db.collection(COLLECTIONS.products);
  if (input.id) {
    await collection.doc(input.id).update({
      name,
      category,
      price,
      stock,
      emoji,
      image: input.image,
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
      image: input.image,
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

export async function resetDemo(): Promise<Result> {
  await requireAdmin();
  await resetDemoData();
  refresh();
  return ok();
}
