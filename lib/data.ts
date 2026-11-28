import {
  FALLBACK_MENU,
  FALLBACK_PRODUCTS,
  FALLBACK_RIDERS,
  FALLBACK_SETTINGS,
  FALLBACK_VENDORS,
} from "./fallback";
import { COLLECTIONS, getFirestoreDb, SETTINGS_DOC } from "./firebase";
import { ensureSeeded } from "./seed";
import type {
  HistoryRow,
  MenuItem,
  OrderItem,
  OrderRow,
  OrderType,
  Product,
  PublicSettings,
  Rider,
  Settings,
  Vendor,
} from "./types";

export const DEFAULT_SETTINGS: Settings = {
  whatsapp: "08071472771",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "1234",
};

const TEXT_KEYS = ["whatsapp", "businessAddress", "adminPin"] as const;

type Doc = Record<string, unknown>;

function isQuotaError(error: unknown) {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code?: unknown }).code === 8
  );
}

/** Firestore's free plan has a daily quota. If it is spent, serve the bundled
 *  catalogue instead of returning a 500 for every customer page. */
async function withQuotaFallback<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (isQuotaError(error)) return fallback;
    throw error;
  }
}

/** Security-sensitive read: never substitutes the demo PIN when Firestore is down. */
export async function getSettingsStrict(): Promise<Settings> {
  await ensureSeeded();
  const snap = await getFirestoreDb().collection(COLLECTIONS.settings).doc(SETTINGS_DOC).get();
  const stored = (snap.data() ?? {}) as Doc;
  const settings = { ...DEFAULT_SETTINGS } as Record<string, string>;
  for (const key of TEXT_KEYS) {
    const value = stored[key];
    if (typeof value === "string" && value !== "") settings[key] = value;
  }
  return settings as Settings;
}

export async function getSettings(): Promise<Settings> {
  return withQuotaFallback(() => getSettingsStrict(), FALLBACK_SETTINGS);
}

/** Settings for the customer app — strips the admin PIN before it reaches the browser. */
export async function getPublicSettings(): Promise<PublicSettings> {
  const { adminPin: _adminPin, ...publicSettings } = await getSettings();
  return publicSettings;
}

export async function listVendors(): Promise<Vendor[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.vendors).get();
    return snap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Doc) }) as unknown as Vendor)
      .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  }, FALLBACK_VENDORS);
}

export async function getVendor(id: string): Promise<Vendor | undefined> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.vendors).doc(id).get();
    if (!snap.exists) return undefined;
    return { id: snap.id, ...(snap.data() as Doc) } as unknown as Vendor;
  }, FALLBACK_VENDORS.find((vendor) => vendor.id === id));
}

export async function listMenu(vendorId: string): Promise<MenuItem[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb()
      .collection(COLLECTIONS.menuItems)
      .where("vendorId", "==", vendorId)
      .get();
    return snap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Doc) }) as unknown as MenuItem)
      .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  }, FALLBACK_MENU.filter((item) => item.vendorId === vendorId));
}

export async function listProducts(): Promise<Product[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.products).get();
    return snap.docs
      .map((doc) => {
        const data = doc.data() as Doc;
        return {
          id: doc.id,
          ...data,
          image: typeof data.image === "string" ? data.image : null,
          images: Array.isArray(data.images)
            ? data.images.filter((value): value is string => typeof value === "string")
            : [],
        } as unknown as Product;
      })
      .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  }, FALLBACK_PRODUCTS);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.products).doc(id).get();
    if (!snap.exists) return undefined;
    const data = snap.data() as Doc;
    return {
      id: snap.id,
      ...data,
      image: typeof data.image === "string" ? data.image : null,
      images: Array.isArray(data.images)
        ? data.images.filter((value): value is string => typeof value === "string")
        : [],
    } as unknown as Product;
  }, FALLBACK_PRODUCTS.find((product) => product.id === id));
}

export async function listRiders(): Promise<Rider[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.riders).get();
    return snap.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as Doc) }) as unknown as Rider)
      .sort((a, b) => a.createdAt - b.createdAt);
  }, FALLBACK_RIDERS);
}

function statusWeight(status: string) {
  if (status === "New") return 0;
  if (status === "Delivered") return 1;
  if (status === "Cancelled") return 2;
  return 0;
}

function toOrderRow(
  id: string,
  data: Doc,
  vendors: Map<string, Vendor>,
  riders: Map<string, Rider>,
): OrderRow {
  const items = (Array.isArray(data.items) ? data.items : []) as OrderItem[];
  const vendor = data.vendorId ? vendors.get(String(data.vendorId)) : undefined;
  const rider = data.riderId ? riders.get(String(data.riderId)) : undefined;
  return {
    id,
    orderNo: String(data.orderNo ?? ""),
    type: data.type as OrderType,
    customerName: String(data.customerName ?? ""),
    customerPhone: String(data.customerPhone ?? ""),
    customerAddress: (data.customerAddress as string | null) ?? null,
    vendorId: (data.vendorId as string | null) ?? null,
    vendorName: vendor?.name ?? (typeof data.vendorName === "string" ? data.vendorName : null),
    riderId: (data.riderId as string | null) ?? null,
    riderName: rider?.name ?? null,
    riderPhone: rider?.phone ?? null,
    status: String(data.status ?? "New"),
    payMethod: String(data.payMethod ?? ""),
    isPaid: Number(data.isPaid ?? 0),
    subtotal: Number(data.subtotal ?? 0),
    total: Number(data.total ?? 0),
    pickupAddress: (data.pickupAddress as string | null) ?? null,
    dropoffAddress: (data.dropoffAddress as string | null) ?? null,
    senderPhone: (data.senderPhone as string | null) ?? null,
    receiverName: (data.receiverName as string | null) ?? null,
    receiverPhone: (data.receiverPhone as string | null) ?? null,
    note: (data.note as string | null) ?? null,
    orderMode: (data.orderMode as OrderRow["orderMode"]) ?? null,
    createdAt: Number(data.createdAt ?? 0),
    updatedAt: Number(data.updatedAt ?? 0),
    itemSummary: items.length
      ? items.map((item) => `${item.qty}× ${item.name}`).join(", ")
      : null,
  };
}

async function loadOrders(filters: { type?: string; status?: string; q?: string } = {}) {
  await ensureSeeded();
  const db = getFirestoreDb();
  const [ordersSnap, vendors, riders] = await Promise.all([
    db.collection(COLLECTIONS.orders).get(),
    listVendors(),
    listRiders(),
  ]);

  const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const riderMap = new Map(riders.map((rider) => [rider.id, rider]));

  const query = filters.q?.trim().toLowerCase() ?? "";
  let rows = ordersSnap.docs.map((doc) => toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap));

  if (filters.type && filters.type !== "all") rows = rows.filter((row) => row.type === filters.type);
  if (filters.status && filters.status !== "all") rows = rows.filter((row) => row.status === filters.status);
  if (query) {
    rows = rows.filter(
      (row) =>
        row.orderNo.toLowerCase().includes(query) ||
        row.customerName.toLowerCase().includes(query) ||
        row.customerPhone.toLowerCase().includes(query),
    );
  }

  rows.sort((a, b) => b.createdAt - a.createdAt || statusWeight(a.status) - statusWeight(b.status));
  return rows;
}

export function listOrders(filters: { type?: string; status?: string; q?: string } = {}) {
  return loadOrders(filters);
}

export async function getOrderByNo(orderNo: string): Promise<OrderRow | undefined> {
  await ensureSeeded();
  const db = getFirestoreDb();
  const snap = await db
    .collection(COLLECTIONS.orders)
    .where("orderNo", "==", orderNo)
    .limit(1)
    .get();
  if (snap.empty) return undefined;
  const [vendors, riders] = await Promise.all([listVendors(), listRiders()]);
  const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const riderMap = new Map(riders.map((rider) => [rider.id, rider]));
  const doc = snap.docs[0];
  return toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap);
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  await ensureSeeded();
  const snap = await getFirestoreDb().collection(COLLECTIONS.orders).doc(orderId).get();
  if (!snap.exists) return [];
  const data = snap.data() as Doc;
  return (Array.isArray(data.items) ? data.items : []) as OrderItem[];
}

export async function getOrderHistory(orderId: string): Promise<HistoryRow[]> {
  await ensureSeeded();
  const snap = await getFirestoreDb().collection(COLLECTIONS.orders).doc(orderId).get();
  if (!snap.exists) return [];
  const data = snap.data() as Doc;
  const history = (Array.isArray(data.history) ? data.history : []) as HistoryRow[];
  return [...history].sort((a, b) => a.createdAt - b.createdAt);
}

export async function listCustomers(): Promise<
  { phone: string; name: string; orderCount: number; spent: number; lastOrder: number }[]
> {
  const orders = await loadOrders();
  const map = new Map<
    string,
    { phone: string; name: string; orderCount: number; spent: number; lastOrder: number }
  >();
  for (const order of orders) {
    const entry = map.get(order.customerPhone) ?? {
      phone: order.customerPhone,
      name: order.customerName,
      orderCount: 0,
      spent: 0,
      lastOrder: 0,
    };
    entry.orderCount += 1;
    if (order.status !== "Cancelled") entry.spent += order.total;
    if (order.createdAt >= entry.lastOrder) {
      entry.lastOrder = order.createdAt;
      entry.name = order.customerName;
    }
    map.set(order.customerPhone, entry);
  }
  return [...map.values()].sort((a, b) => b.spent - a.spent || b.lastOrder - a.lastOrder);
}

export async function riderJobCounts(): Promise<Record<string, number>> {
  const orders = await loadOrders();
  const counts: Record<string, number> = {};
  for (const order of orders) {
    if (!order.riderId) continue;
    if (order.status === "Delivered" || order.status === "Cancelled") continue;
    counts[order.riderId] = (counts[order.riderId] ?? 0) + 1;
  }
  return counts;
}

export async function orderTypeCounts(): Promise<Record<OrderType, number>> {
  const orders = await loadOrders();
  const counts: Record<OrderType, number> = { food: 0, parcel: 0, appliance: 0 };
  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    counts[order.type] = (counts[order.type] ?? 0) + 1;
  }
  return counts;
}
