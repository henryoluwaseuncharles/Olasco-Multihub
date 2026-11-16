export type OrderType = "food" | "parcel" | "appliance";
export type OrderMode = "buy" | "pickup";

export const FLOWS: Record<OrderType, readonly string[]> = {
  food: ["New", "Accepted", "Preparing", "Ready for pickup", "Out for delivery", "Delivered"],
  parcel: ["New", "Rider assigned", "Picked up", "In transit", "Delivered"],
  appliance: ["New", "Confirmed", "Packed", "Out for delivery", "Delivered"],
};

export const TYPE_LABEL: Record<OrderType, string> = {
  food: "Food Delivery",
  parcel: "Pick up and delivery",
  appliance: "Appliance",
};

export const TYPE_ICON: Record<OrderType, string> = {
  food: "🍽️",
  parcel: "📦",
  appliance: "📺",
};

export const PAY_METHODS = ["Pay on delivery", "Card / Transfer"] as const;

export function isFinal(status: string) {
  return status === "Delivered" || status === "Cancelled";
}

export function nextStatus(type: OrderType, status: string): string | null {
  const flow = FLOWS[type];
  const index = flow.indexOf(status);
  if (index < 0 || index >= flow.length - 1) return null;
  return flow[index + 1];
}

export function statusTone(status: string): "new" | "progress" | "done" | "cancelled" {
  if (status === "New") return "new";
  if (status === "Cancelled") return "cancelled";
  if (status === "Delivered") return "done";
  return "progress";
}

export type OrderRow = {
  id: string;
  orderNo: string;
  type: OrderType;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  vendorId: string | null;
  vendorName: string | null;
  riderId: string | null;
  riderName: string | null;
  riderPhone: string | null;
  status: string;
  payMethod: string;
  isPaid: number;
  subtotal: number;
  fee: number;
  total: number;
  deliveryFee: number;
  serviceFee: number;
  pickupAddress: string | null;
  dropoffAddress: string | null;
  senderPhone: string | null;
  receiverName: string | null;
  receiverPhone: string | null;
  note: string | null;
  orderMode: OrderMode | null;
  createdAt: number;
  updatedAt: number;
  itemSummary: string | null;
};

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  menuItemId: string | null;
  productId: string | null;
};

export type HistoryRow = { id: string; status: string; note: string | null; createdAt: number };

export type Vendor = {
  id: string;
  name: string;
  cuisine: string;
  eta: string;
  rating: number;
  emoji: string;
  image: string | null;
  isOpen: number;
  sort: number;
};

export type MenuItem = {
  id: string;
  vendorId: string;
  name: string;
  description: string | null;
  price: number;
  isAvailable: number;
  sort: number;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
  description: string | null;
  sort: number;
};

export type Rider = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: "available" | "busy" | "offline";
  createdAt: number;
};

export type Settings = {
  baseFee: number;
  serviceFeePct: number;
  parcelSmall: number;
  parcelMedium: number;
  parcelLarge: number;
  applianceDelivery: number;
  pickupHandling: number;
  whatsapp: string;
  phone: string;
  businessAddress: string;
  adminPin: string;
};

/** Settings safe to send to the browser — everything except the admin PIN. */
export type PublicSettings = Omit<Settings, "adminPin">;
