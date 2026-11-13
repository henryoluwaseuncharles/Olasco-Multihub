import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

const id = (prefix: string) => `${prefix}_${randomUUID().slice(0, 8)}`;

const DEFAULT_SETTINGS: Record<string, string> = {
  baseFee: "500",
  serviceFeePct: "5",
  parcelSmall: "700",
  parcelMedium: "1200",
  parcelLarge: "2500",
  applianceDelivery: "3000",
  pickupHandling: "1500",
  whatsapp: "08071472771",
  phone: "08063147100",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "1234",
};

type SeedOrder = {
  no: string;
  type: "food" | "parcel" | "appliance";
  mode?: "buy" | "pickup";
  name: string;
  phone: string;
  address: string;
  vendorId?: string;
  riderId?: string;
  status: string;
  pay: string;
  paid: boolean;
  subtotal: number;
  fee: number;
  delivery?: number;
  service?: number;
  pickup?: string;
  dropoff?: string;
  senderPhone?: string;
  receiverName?: string;
  receiverPhone?: string;
  note?: string;
  items: { name: string; qty: number; price: number; menuId?: string; productId?: string }[];
  history: string[];
  createdAt: number;
};

function insertOrder(db: DatabaseSync, o: SeedOrder) {
  const orderId = id("o");
  const total = o.subtotal + o.fee;
  db.prepare(
    `INSERT INTO orders (id, order_no, type, customer_id, customer_name, customer_phone, customer_address,
      vendor_id, rider_id, status, pay_method, is_paid, subtotal, fee, total, delivery_fee, service_fee,
      pickup_address, dropoff_address, sender_phone, receiver_name, receiver_phone, note, order_mode, created_at, updated_at)
     VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    orderId,
    o.no,
    o.type,
    o.name,
    o.phone,
    o.address,
    o.vendorId ?? null,
    o.riderId ?? null,
    o.status,
    o.pay,
    o.paid ? 1 : 0,
    o.subtotal,
    o.fee,
    total,
    o.delivery ?? o.fee,
    o.service ?? 0,
    o.pickup ?? null,
    o.dropoff ?? null,
    o.senderPhone ?? null,
    o.receiverName ?? null,
    o.receiverPhone ?? null,
    o.note ?? null,
    o.mode ?? null,
    o.createdAt,
    o.createdAt,
  );

  for (const item of o.items) {
    db.prepare(
      "INSERT INTO order_items (id, order_id, menu_item_id, product_id, name, qty, price) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).run(
      id("oi"),
      orderId,
      item.menuId ?? null,
      item.productId ?? null,
      item.name,
      item.qty,
      item.price,
    );
  }

  const step = Math.max(4 * 60 * 1000, Math.floor((Date.now() - o.createdAt) / (o.history.length + 1)));
  o.history.forEach((status, index) => {
    db.prepare(
      "INSERT INTO order_history (id, order_id, status, note, created_at) VALUES (?, ?, ?, NULL, ?)",
    ).run(id("h"), orderId, status, o.createdAt + step * index);
  });
}

export function seedDatabase(db: DatabaseSync, opts: { ordersOnly?: boolean } = {}) {
  const settingsCount = (
    db.prepare("SELECT COUNT(*) AS c FROM settings").get() as { c: number }
  ).c;

  if (settingsCount === 0 && !opts.ordersOnly) {
    const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) insertSetting.run(key, value);

    const users: [string, string, string][] = [
      ["u_admin", "Olasco Admin", "08000000001"],
      ["u_demo1", "Chidinma Okafor", "08033445566"],
      ["u_demo2", "Musa Ibrahim", "08055667788"],
      ["u_demo3", "Blessing Ade", "08099887766"],
      ["u_demo4", "Ngozi Eze", "07011223344"],
    ];
    const now = Date.now();
    for (const [userId, name, phone] of users) {
      db.prepare(
        "INSERT INTO users (id, name, phone, role, address, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(
        userId,
        name,
        phone,
        userId === "u_admin" ? "admin" : "customer",
        null,
        now,
      );
    }

    const vendors: [string, string, string, string, number, string, string, number][] = [
      ["v_mama", "Mama Put Kitchen", "Local", "25-35", 4.6, "🍛", "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80&auto=format&fit=crop", 1],
      ["v_crispy", "Crispy Bites", "Fast food", "20-30", 4.4, "🍗", "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&q=80&auto=format&fit=crop", 1],
      ["v_suya", "Suya Spot Ogbomoso", "Grills", "15-25", 4.7, "🍢", "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80&auto=format&fit=crop", 1],
      ["v_bakery", "Sweet Crumbs Bakery", "Bakery", "30-40", 4.3, "🥐", "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80&auto=format&fit=crop", 0],
      ["v_basira", "Iya Basira Canteen", "Local", "20-30", 4.5, "🍲", "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&auto=format&fit=crop", 1],
    ];
    for (const [vendorId, name, cuisine, eta, rating, emoji, image, open] of vendors) {
      db.prepare(
        "INSERT INTO vendors (id, name, cuisine, eta, rating, emoji, image, is_open, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).run(vendorId, name, cuisine, eta, rating, emoji, image, open, vendors.findIndex((v) => v[0] === vendorId));
    }

    const menu: [string, string, string, number, number][] = [
      ["v_mama", "Jollof Rice & Chicken", "Smoky jollof with grilled chicken and fried plantain", 2500, 1],
      ["v_mama", "Amala, Ewedu & Gbegiri", "Fresh amala with ewedu, gbegiri and goat meat", 2000, 1],
      ["v_mama", "Pounded Yam & Egusi", "Smooth pounded yam with rich egusi soup", 2800, 1],
      ["v_mama", "Efo Riro & Rice", "Vegetable stew with assorted meat and steamed rice", 2400, 1],
      ["v_crispy", "Chicken Burger", "Crispy chicken fillet, lettuce and house sauce", 3000, 1],
      ["v_crispy", "Fried Chicken & Chips", "Two pieces of chicken with seasoned chips", 3500, 1],
      ["v_crispy", "Beef Shawarma", "Grilled beef, cabbage and creamy sauce", 2200, 1],
      ["v_crispy", "Chicken Wrap", "Soft wrap with grilled chicken and veggies", 2600, 0],
      ["v_suya", "Beef Suya (large)", "Spicy beef skewers with onions and tomato", 2000, 1],
      ["v_suya", "Chicken Suya (large)", "Char-grilled chicken with yaji spice", 2500, 1],
      ["v_suya", "Asun (peppered goat)", "Smoky goat meat tossed in pepper sauce", 3200, 1],
      ["v_bakery", "Meat Pie (3 pcs)", "Flaky pastry filled with seasoned mince", 1500, 1],
      ["v_bakery", "Birthday Cake (small)", "Vanilla sponge with buttercream, serves 6", 12000, 1],
      ["v_basira", "Ofada Rice & Ayamase", "Local rice with spicy green pepper stew", 2600, 1],
      ["v_basira", "Beans & Plantain", "Honey beans with fried plantain and sauce", 1500, 1],
      ["v_basira", "Pepper Soup (catfish)", "Hot and spicy catfish pepper soup", 3000, 1],
    ];
    menu.forEach(([vendorId, name, description, price, avail], index) => {
      db.prepare(
        "INSERT INTO menu_items (id, vendor_id, name, description, price, is_available, sort) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ).run(id("m"), vendorId, name, description, price, avail, index);
    });

    const products: [string, string, number, number, string, string][] = [
      ["43\" Smart TV", "Smart TVs", 215000, 8, "📺", "Full HD smart television with built-in streaming apps."],
      ["55\" Smart TV", "Smart TVs", 380000, 4, "📺", "4K UHD smart television with HDR and voice control."],
      ["Double-door Fridge", "Fridges & Freezers", 420000, 3, "🧊", "Energy-efficient double-door refrigerator, 350L."],
      ["Chest Freezer (250L)", "Fridges & Freezers", 260000, 5, "❄️", "Fast-freeze chest freezer with lock and basket."],
      ["Washing Machine 7kg", "Washing Machines", 310000, 2, "🧺", "Front-load washer with 12 wash programmes."],
      ["1.5HP Split AC", "Air Conditioners", 395000, 6, "🌬️", "Inverter split air conditioner with copper coils."],
      ["Blender (1.5L)", "Others", 28000, 12, "🥤", "Strong 1.5L blender with grinding mill."],
      ["Standing Fan 18\"", "Others", 42000, 9, "🌀", "Tall standing fan with adjustable speed."],
    ];
    products.forEach(([name, category, price, stock, emoji, description], index) => {
      db.prepare(
        "INSERT INTO products (id, name, category, price, stock, emoji, description, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      ).run(id("p"), name, category, price, stock, emoji, description, index);
    });

    const riders: [string, string, string, string][] = [
      ["Tunde A.", "0801 000 0001", "Car", "available"],
      ["Sola B.", "0801 000 0002", "Motorbike", "available"],
      ["Kayode O.", "0801 000 0003", "Motorbike", "offline"],
      ["Amaka N.", "0801 000 0004", "Tricycle", "busy"],
    ];
    const nowRider = Date.now();
    for (const [name, phone, vehicle, status] of riders) {
      db.prepare(
        "INSERT INTO riders (id, name, phone, vehicle, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(id("r"), name, phone, vehicle, status, nowRider);
    }
  }

  const existing = (db.prepare("SELECT COUNT(*) AS c FROM orders").get() as { c: number }).c;
  if (existing > 0) return;

  // Demo orders so the admin office has something to work with on first run.
  const menuId = (name: string) =>
    (db.prepare("SELECT id FROM menu_items WHERE name = ? LIMIT 1").get(name) as { id: string } | undefined)?.id;
  const productId = (name: string) =>
    (db.prepare("SELECT id FROM products WHERE name = ? LIMIT 1").get(name) as { id: string } | undefined)?.id;
  const riderId = (name: string) =>
    (db.prepare("SELECT id FROM riders WHERE name = ? LIMIT 1").get(name) as { id: string } | undefined)?.id;

  const now = Date.now();
  const orders: SeedOrder[] = [
    {
      no: "OLA-1041",
      type: "food",
      name: "Chidinma Okafor",
      phone: "08033445566",
      address: "12, opposite LAUTECH main gate, Ogbomoso",
      vendorId: "v_mama",
      riderId: riderId("Tunde A."),
      status: "Delivered",
      pay: "Card / Transfer",
      paid: true,
      subtotal: 6500,
      delivery: 500,
      service: 325,
      fee: 825,
      items: [
        { name: "Jollof Rice & Chicken", qty: 1, price: 2500, menuId: menuId("Jollof Rice & Chicken") },
        { name: "Amala, Ewedu & Gbegiri", qty: 2, price: 2000, menuId: menuId("Amala, Ewedu & Gbegiri") },
      ],
      history: ["New", "Accepted", "Preparing", "Ready for pickup", "Out for delivery", "Delivered"],
      createdAt: now - 2 * 24 * 60 * 60 * 1000,
      note: "Please add plenty of pepper.",
    },
    {
      no: "OLA-1042",
      type: "parcel",
      name: "Musa Ibrahim",
      phone: "08055667788",
      address: "Owode area, Ogbomoso",
      riderId: riderId("Sola B."),
      status: "In transit",
      pay: "Pay on delivery",
      paid: false,
      subtotal: 1200,
      fee: 0,
      items: [{ name: "Package (medium) — Documents for a client", qty: 1, price: 1200 }],
      history: ["New", "Rider assigned", "Picked up", "In transit"],
      createdAt: now - 3 * 60 * 60 * 1000,
      pickup: "Under G area, Ogbomoso",
      dropoff: "OWODE, beside First Bank, Ogbomoso",
      senderPhone: "0805 566 7788",
      receiverName: "Mrs Ade",
      receiverPhone: "0803 555 1212",
    },
    {
      no: "OLA-1043",
      type: "appliance",
      mode: "buy",
      name: "Blessing Ade",
      phone: "08099887766",
      address: "Adenike area, Ogbomoso",
      status: "New",
      pay: "Pay on delivery",
      paid: false,
      subtotal: 215000,
      delivery: 3000,
      service: 0,
      fee: 3000,
      items: [
        { name: "43\" Smart TV", qty: 1, price: 215000, productId: productId("43\" Smart TV") },
      ],
      history: ["New"],
      createdAt: now - 90 * 60 * 1000,
    },
    {
      no: "OLA-1044",
      type: "food",
      name: "Ngozi Eze",
      phone: "07011223344",
      address: "Ilorin road, beside Bovas, Ogbomoso",
      vendorId: "v_crispy",
      status: "New",
      pay: "Pay on delivery",
      paid: false,
      subtotal: 6500,
      delivery: 500,
      service: 325,
      fee: 825,
      items: [
        { name: "Chicken Burger", qty: 1, price: 3000, menuId: menuId("Chicken Burger") },
        { name: "Fried Chicken & Chips", qty: 1, price: 3500, menuId: menuId("Fried Chicken & Chips") },
      ],
      history: ["New"],
      createdAt: now - 20 * 60 * 1000,
      note: "No onions on the burger, please.",
    },
  ];

  for (const order of orders) insertOrder(db, order);
}
