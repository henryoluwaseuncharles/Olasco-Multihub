import {
  FALLBACK_MENU,
  FALLBACK_PRODUCTS,
  FALLBACK_RIDERS,
  FALLBACK_SETTINGS,
  FALLBACK_VENDORS,
} from "./fallback";
import { connection } from "next/server";
import { AggregateField, type Query, type QuerySnapshot } from "firebase-admin/firestore";
import { COLLECTIONS, getFirestoreDb, hasFirebaseCredentials, SETTINGS_DOC } from "./firebase";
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
import { isFinal } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  whatsapp: "08071472771",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "2026",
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
  // If no usable credentials exist (for example while prerendering on a build
  // machine), defer rendering to request time instead of baking bundled demo
  // data into the cached page.
  if (!hasFirebaseCredentials()) await connection();

  try {
    return await read();
  } catch (error) {
    if (!isQuotaError(error)) {
      console.error("[data] Firestore read failed; serving bundled fallback.", error);
    }
    return fallback;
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
      .map((doc) => {
        const data = doc.data() as Doc;
        return {
          id: doc.id,
          ...data,
          isOpen: Number(data.isOpen ?? 1) === 1 ? 1 : 0,
        } as unknown as Vendor;
      })
      .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  }, FALLBACK_VENDORS);
}

export async function getVendor(id: string): Promise<Vendor | undefined> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.vendors).doc(id).get();
    if (!snap.exists) return undefined;
    const data = snap.data() as Doc;
    return {
      id: snap.id,
      ...data,
      isOpen: Number(data.isOpen ?? 1) === 1 ? 1 : 0,
    } as unknown as Vendor;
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
      .map((doc) => {
        const data = doc.data() as Doc;
        return {
          id: doc.id,
          ...data,
          price: Number.isFinite(Number(data.price)) ? Number(data.price) : 0,
          isAvailable: Number(data.isAvailable ?? 1) === 1 ? 1 : 0,
        } as unknown as MenuItem;
      })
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
  const type = filters.type && filters.type !== "all" ? filters.type : null;
  const status = filters.status && filters.status !== "all" ? filters.status : null;
  const query = filters.q?.trim().toLowerCase() ?? "";

  let ordersQuery: Query = db.collection(COLLECTIONS.orders);
  if (type) ordersQuery = ordersQuery.where("type", "==", type);
  if (status) ordersQuery = ordersQuery.where("status", "==", status);
  ordersQuery = ordersQuery.orderBy("createdAt", "desc");
  if (!query) ordersQuery = ordersQuery.limit(200);

  let ordersSnap: QuerySnapshot;
  try {
    ordersSnap = await ordersQuery.get();
  } catch {
    ordersSnap = await db.collection(COLLECTIONS.orders).get();
  }

  const [vendors, riders] = await Promise.all([listVendors(), listRiders()]);
  const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const riderMap = new Map(riders.map((rider) => [rider.id, rider]));

  let rows = ordersSnap.docs.map((doc) => toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap));
  if (type) rows = rows.filter((row) => row.type === type);
  if (status) rows = rows.filter((row) => row.status === status);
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
  return withQuotaFallback(() => loadOrders(filters), []);
}

export async function getOrderByNo(orderNo: string): Promise<OrderRow | undefined> {
  return withQuotaFallback(async () => {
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
  }, undefined);
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.orders).doc(orderId).get();
    if (!snap.exists) return [];
    const data = snap.data() as Doc;
    return (Array.isArray(data.items) ? data.items : []) as OrderItem[];
  }, []);
}

export async function getOrderHistory(orderId: string): Promise<HistoryRow[]> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const snap = await getFirestoreDb().collection(COLLECTIONS.orders).doc(orderId).get();
    if (!snap.exists) return [];
    const data = snap.data() as Doc;
    const history = (Array.isArray(data.history) ? data.history : []) as HistoryRow[];
    return [...history].sort((a, b) => a.createdAt - b.createdAt);
  }, []);
}

export async function listCustomers(): Promise<
  { phone: string; name: string; orderCount: number; spent: number; lastOrder: number }[]
> {
  return withQuotaFallback(async () => {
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
  }, []);
}

export async function riderJobCounts(): Promise<Record<string, number>> {
  return withQuotaFallback(async () => {
    const orders = await loadOrders();
    const counts: Record<string, number> = {};
    for (const order of orders) {
      if (!order.riderId) continue;
      if (order.status === "Delivered" || order.status === "Cancelled") continue;
      counts[order.riderId] = (counts[order.riderId] ?? 0) + 1;
    }
    return counts;
  }, {});
}

export async function orderTypeCounts(): Promise<Record<OrderType, number>> {
  return withQuotaFallback(async () => {
    const orders = await loadOrders();
    const counts: Record<OrderType, number> = { food: 0, parcel: 0, appliance: 0 };
    for (const order of orders) {
      if (order.status === "Cancelled") continue;
      counts[order.type] = (counts[order.type] ?? 0) + 1;
    }
    return counts;
  }, { food: 0, parcel: 0, appliance: 0 });
}

export type DashboardData = {
  counts: Record<OrderType, number>;
  todayCount: number;
  active: number;
  awaiting: OrderRow[];
  revenue: number;
  availableRiders: number;
  totalRiders: number;
  recent: OrderRow[];
};

export async function getDashboardData(): Promise<DashboardData> {
  return withQuotaFallback(async () => {
    await ensureSeeded();
    const db = getFirestoreDb();
    const orders = db.collection(COLLECTIONS.orders);
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    try {
      const [riders, recentSnap, awaitingSnap, typeCounts, todayAgg, activeAgg, revenueAgg] =
        await Promise.all([
          listRiders(),
          orders.orderBy("createdAt", "desc").limit(6).get(),
          orders.where("status", "==", "New").orderBy("createdAt", "desc").limit(5).get(),
          Promise.all(
            (["food", "parcel", "appliance"] as OrderType[]).map(async (type) => {
              const [total, cancelled] = await Promise.all([
                orders.where("type", "==", type).count().get(),
                orders.where("type", "==", type).where("status", "==", "Cancelled").count().get(),
              ]);
              return [type, Math.max(0, total.data().count - cancelled.data().count)] as const;
            }),
          ),
          orders.where("createdAt", ">=", startOfToday).count().get(),
          orders.where("status", "in", ["New", "Confirmed", "Preparing", "Ready", "Rider assigned", "Picked up", "Out for delivery"]).count().get(),
          orders.where("status", "!=", "Cancelled").aggregate({ total: AggregateField.sum("total") }).get(),
        ]);

      const [vendors] = await Promise.all([listVendors()]);
      const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor]));
      const riderMap = new Map(riders.map((rider) => [rider.id, rider]));
      const recent = recentSnap.docs.map((doc) => toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap));
      const awaiting = awaitingSnap.docs.map((doc) => toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap));

      const counts = { food: 0, parcel: 0, appliance: 0 } as Record<OrderType, number>;
      for (const [type, count] of typeCounts) counts[type] = count;

      return {
        counts,
        todayCount: todayAgg.data().count,
        active: activeAgg.data().count,
        awaiting,
        revenue: Number(revenueAgg.data().total ?? 0),
        availableRiders: riders.filter((rider) => rider.status === "available").length,
        totalRiders: riders.length,
        recent,
      };
    } catch {
      const [riders, vendors, recentSnap] = await Promise.all([
        listRiders(),
        listVendors(),
        orders.orderBy("createdAt", "desc").limit(120).get(),
      ]);
      const vendorMap = new Map(vendors.map((vendor) => [vendor.id, vendor]));
      const riderMap = new Map(riders.map((rider) => [rider.id, rider]));
      const rows = recentSnap.docs.map((doc) => toOrderRow(doc.id, doc.data() as Doc, vendorMap, riderMap));
      const counts: Record<OrderType, number> = { food: 0, parcel: 0, appliance: 0 };
      for (const row of rows) {
        if (row.status !== "Cancelled") counts[row.type] = (counts[row.type] ?? 0) + 1;
      }
      const todayCount = rows.filter((row) => row.createdAt >= startOfToday).length;
      const active = rows.filter((row) => !isFinal(row.status)).length;
      const awaiting = rows.filter((row) => row.status === "New").slice(0, 5);
      const revenue = rows.filter((row) => row.status !== "Cancelled").reduce((sum, row) => sum + row.total, 0);
      return {
        counts,
        todayCount,
        active,
        awaiting,
        revenue,
        availableRiders: riders.filter((rider) => rider.status === "available").length,
        totalRiders: riders.length,
        recent: rows.slice(0, 6),
      };
    }
  }, {
    counts: { food: 0, parcel: 0, appliance: 0 },
    todayCount: 0,
    active: 0,
    awaiting: [],
    revenue: 0,
    availableRiders: 0,
    totalRiders: 0,
    recent: [],
  });
}
