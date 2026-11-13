import { getDb } from "./db";
import type {
  HistoryRow,
  MenuItem,
  OrderItem,
  OrderRow,
  OrderType,
  Product,
  Rider,
  Settings,
  Vendor,
} from "./types";

/**
 * node:sqlite returns rows with a null prototype. Next.js refuses to serialise
 * those across the server/client boundary, so every query result is copied into
 * a plain object before it leaves this module.
 */
function plain<T>(value: T): T {
  return value == null ? value : ({ ...value } as T);
}

function plainAll<T>(values: T[]): T[] {
  return values.map((value) => plain(value));
}

export const DEFAULT_SETTINGS: Settings = {
  baseFee: 500,
  serviceFeePct: 5,
  parcelSmall: 700,
  parcelMedium: 1200,
  parcelLarge: 2500,
  applianceDelivery: 3000,
  pickupHandling: 1500,
  whatsapp: "08071472771",
  phone: "08063147100",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "1234",
};

export function getSettings(): Settings {
  const rows = getDb().prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const numeric = [
    "baseFee",
    "serviceFeePct",
    "parcelSmall",
    "parcelMedium",
    "parcelLarge",
    "applianceDelivery",
    "pickupHandling",
  ] as const;
  const settings = { ...DEFAULT_SETTINGS };
  for (const key of numeric) {
    if (stored[key] !== undefined && stored[key] !== "") settings[key] = Number(stored[key]);
  }
  for (const key of ["whatsapp", "phone", "businessAddress", "adminPin"] as const) {
    if (stored[key] !== undefined && stored[key] !== "") settings[key] = stored[key];
  }
  return settings;
}

export function listVendors(): Vendor[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, name, cuisine, eta, rating, emoji, image, is_open AS isOpen, sort FROM vendors ORDER BY sort, name",
      )
      .all() as Vendor[],
  );
}

export function getVendor(id: string): Vendor | undefined {
  return plain(
    getDb()
      .prepare(
        "SELECT id, name, cuisine, eta, rating, emoji, image, is_open AS isOpen, sort FROM vendors WHERE id = ?",
      )
      .get(id) as Vendor | undefined,
  );
}

export function listMenu(vendorId: string): MenuItem[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, vendor_id AS vendorId, name, description, price, is_available AS isAvailable, sort FROM menu_items WHERE vendor_id = ? ORDER BY sort, name",
      )
      .all(vendorId) as MenuItem[],
  );
}

export function listProducts(): Product[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, name, category, price, stock, emoji, description, sort FROM products ORDER BY sort, name",
      )
      .all() as Product[],
  );
}

export function getProduct(id: string): Product | undefined {
  return plain(
    getDb()
      .prepare(
        "SELECT id, name, category, price, stock, emoji, description, sort FROM products WHERE id = ?",
      )
      .get(id) as Product | undefined,
  );
}

export function listRiders(): Rider[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, name, phone, vehicle, status, created_at AS createdAt FROM riders ORDER BY created_at",
      )
      .all() as Rider[],
  );
}

const ORDER_SELECT = `
  SELECT o.id, o.order_no AS orderNo, o.type, o.customer_name AS customerName,
         o.customer_phone AS customerPhone, o.customer_address AS customerAddress,
         o.vendor_id AS vendorId, v.name AS vendorName,
         o.rider_id AS riderId, r.name AS riderName, r.phone AS riderPhone,
         o.status, o.pay_method AS payMethod, o.is_paid AS isPaid,
         o.subtotal, o.fee, o.total, o.delivery_fee AS deliveryFee, o.service_fee AS serviceFee,
         o.pickup_address AS pickupAddress, o.dropoff_address AS dropoffAddress,
         o.sender_phone AS senderPhone,
         o.receiver_name AS receiverName, o.receiver_phone AS receiverPhone,
         o.note, o.order_mode AS orderMode, o.created_at AS createdAt, o.updated_at AS updatedAt,
         (SELECT GROUP_CONCAT(oi.qty || '× ' || oi.name, ', ')
            FROM order_items oi WHERE oi.order_id = o.id) AS itemSummary
  FROM orders o
  LEFT JOIN vendors v ON v.id = o.vendor_id
  LEFT JOIN riders r ON r.id = o.rider_id
`;

export function listOrders(filters: { type?: string; status?: string; q?: string } = {}) {
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filters.type && filters.type !== "all") {
    clauses.push("o.type = ?");
    params.push(filters.type);
  }
  if (filters.status && filters.status !== "all") {
    clauses.push("o.status = ?");
    params.push(filters.status);
  }
  if (filters.q) {
    clauses.push("(o.order_no LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return plainAll(
    getDb()
      .prepare(
        `${ORDER_SELECT} ${where}
       ORDER BY CASE WHEN o.status = 'New' THEN 0 WHEN o.status = 'Cancelled' THEN 2 WHEN o.status = 'Delivered' THEN 1 ELSE 0 END,
                o.created_at DESC`,
      )
      .all(...params) as OrderRow[],
  );
}

export function getOrderByNo(orderNo: string): OrderRow | undefined {
  return plain(
    getDb().prepare(`${ORDER_SELECT} WHERE o.order_no = ?`).get(orderNo) as OrderRow | undefined,
  );
}

export function getOrderById(id: string): OrderRow | undefined {
  return plain(
    getDb().prepare(`${ORDER_SELECT} WHERE o.id = ?`).get(id) as OrderRow | undefined,
  );
}

export function getOrderItems(orderId: string): OrderItem[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, name, qty, price, menu_item_id AS menuItemId, product_id AS productId FROM order_items WHERE order_id = ?",
      )
      .all(orderId) as OrderItem[],
  );
}

export function getOrderHistory(orderId: string): HistoryRow[] {
  return plainAll(
    getDb()
      .prepare(
        "SELECT id, status, note, created_at AS createdAt FROM order_history WHERE order_id = ? ORDER BY created_at",
      )
      .all(orderId) as HistoryRow[],
  );
}

export function listCustomerOrders(phone: string): OrderRow[] {
  return plainAll(
    getDb()
      .prepare(`${ORDER_SELECT} WHERE o.customer_phone = ? ORDER BY o.created_at DESC`)
      .all(phone) as OrderRow[],
  );
}

export function getActiveOrder(phone: string): OrderRow | undefined {
  return plain(
    getDb()
      .prepare(
        `${ORDER_SELECT} WHERE o.customer_phone = ? AND o.status NOT IN ('Delivered', 'Cancelled')
       ORDER BY o.created_at DESC LIMIT 1`,
      )
      .get(phone) as OrderRow | undefined,
  );
}

export function listCustomers() {
  return plainAll(
    getDb()
      .prepare(
        `SELECT o.customer_phone AS phone,
              (SELECT o2.customer_name FROM orders o2 WHERE o2.customer_phone = o.customer_phone
                ORDER BY o2.created_at DESC LIMIT 1) AS name,
              COUNT(*) AS orderCount,
              COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total ELSE 0 END), 0) AS spent,
              MAX(o.created_at) AS lastOrder
       FROM orders o
       GROUP BY o.customer_phone
       ORDER BY spent DESC, lastOrder DESC`,
      )
      .all() as { phone: string; name: string; orderCount: number; spent: number; lastOrder: number }[],
  );
}

export function riderJobCounts(): Record<string, number> {
  const rows = getDb()
    .prepare(
      "SELECT rider_id AS riderId, COUNT(*) AS count FROM orders WHERE rider_id IS NOT NULL AND status NOT IN ('Delivered', 'Cancelled') GROUP BY rider_id",
    )
    .all() as { riderId: string; count: number }[];
  return Object.fromEntries(rows.map((row) => [row.riderId, row.count]));
}

export function orderTypeCounts(): Record<OrderType, number> {
  const rows = getDb()
    .prepare(
      "SELECT type, COUNT(*) AS count FROM orders WHERE status != 'Cancelled' GROUP BY type",
    )
    .all() as { type: OrderType; count: number }[];
  const counts: Record<OrderType, number> = { food: 0, parcel: 0, appliance: 0 };
  for (const row of rows) counts[row.type] = row.count;
  return counts;
}

export function customerForPhone(phone: string) {
  return plain(
    getDb()
      .prepare("SELECT id, name, phone, address, role FROM users WHERE phone = ?")
      .get(phone) as
      | { id: string; name: string; phone: string; address: string | null; role: string }
      | undefined,
  );
}

export function findUserById(id: string) {
  return plain(
    getDb()
      .prepare("SELECT id, name, phone, address, role FROM users WHERE id = ?")
      .get(id) as
      | { id: string; name: string; phone: string; address: string | null; role: string }
      | undefined,
  );
}
