import type { Firestore } from "firebase-admin/firestore";
import { COLLECTIONS, getFirestoreDb, newId, SETTINGS_DOC } from "./firebase";

const DEFAULT_SETTINGS = {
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

const demoOrdersEnabled = () => process.env.OLASCO_SEED_DEMO !== "false";

async function seedCatalogue(db: Firestore) {
  const batch = db.batch();

  batch.set(db.collection(COLLECTIONS.settings).doc(SETTINGS_DOC), DEFAULT_SETTINGS);

  const users: [string, string, string][] = [
    ["u_admin", "Olasco Admin", "08000000001"],
    ["u_demo1", "Chidinma Okafor", "08033445566"],
    ["u_demo2", "Musa Ibrahim", "08055667788"],
    ["u_demo3", "Blessing Ade", "08099887766"],
    ["u_demo4", "Ngozi Eze", "07011223344"],
  ];
  const now = Date.now();
  for (const [userId, name, phone] of users) {
    batch.set(db.collection(COLLECTIONS.users).doc(userId), {
      name,
      phone,
      role: userId === "u_admin" ? "admin" : "customer",
      address: null,
      createdAt: now,
    });
  }

  const vendors: [string, string, string, string, number, string, string, number][] = [
    ["v_mama", "Mama Put Kitchen", "Local", "25-35", 4.6, "🍛", "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80&auto=format&fit=crop", 1],
    ["v_crispy", "Crispy Bites", "Fast food", "20-30", 4.4, "🍗", "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&q=80&auto=format&fit=crop", 1],
    ["v_suya", "Suya Spot Ogbomoso", "Grills", "15-25", 4.7, "🍢", "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80&auto=format&fit=crop", 1],
    ["v_bakery", "Sweet Crumbs Bakery", "Bakery", "30-40", 4.3, "🥐", "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80&auto=format&fit=crop", 0],
    ["v_basira", "Iya Basira Canteen", "Local", "20-30", 4.5, "🍲", "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80&auto=format&fit=crop", 1],
  ];
  vendors.forEach(([id, name, cuisine, eta, rating, emoji, image, open], index) => {
    batch.set(db.collection(COLLECTIONS.vendors).doc(id), {
      name,
      cuisine,
      eta,
      rating,
      emoji,
      image,
      isOpen: open,
      sort: index,
    });
  });

  const menuIdByName = new Map<string, string>();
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
    const itemId = newId("m");
    menuIdByName.set(name, itemId);
    batch.set(db.collection(COLLECTIONS.menuItems).doc(itemId), {
      vendorId,
      name,
      description,
      price,
      isAvailable: avail,
      sort: index,
    });
  });

  const productIdByName = new Map<string, string>();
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
    const productId = newId("p");
    productIdByName.set(name, productId);
    batch.set(db.collection(COLLECTIONS.products).doc(productId), {
      name,
      category,
      price,
      stock,
      emoji,
      description,
      sort: index,
    });
  });

  const riderIdByName = new Map<string, string>();
  const riders: [string, string, string, string][] = [
    ["Tunde A.", "0801 000 0001", "Car", "available"],
    ["Sola B.", "0801 000 0002", "Motorbike", "available"],
    ["Kayode O.", "0801 000 0003", "Motorbike", "offline"],
    ["Amaka N.", "0801 000 0004", "Tricycle", "busy"],
  ];
  for (const [name, phone, vehicle, status] of riders) {
    const riderId = newId("r");
    riderIdByName.set(name, riderId);
    batch.set(db.collection(COLLECTIONS.riders).doc(riderId), {
      name,
      phone,
      vehicle,
      status,
      createdAt: now,
    });
  }

  await batch.commit();
  return { menuIdByName, productIdByName, riderIdByName };
}

async function seedOrders(
  db: Firestore,
  refs: {
    menuIdByName: Map<string, string>;
    productIdByName: Map<string, string>;
    riderIdByName: Map<string, string>;
  },
) {
  const { menuIdByName, productIdByName, riderIdByName } = refs;
  const now = Date.now();

  const orders: SeedOrder[] = [
    {
      no: "OLA-1041",
      type: "food",
      name: "Chidinma Okafor",
      phone: "08033445566",
      address: "12, opposite LAUTECH main gate, Ogbomoso",
      vendorId: "v_mama",
      riderId: riderIdByName.get("Tunde A."),
      status: "Delivered",
      pay: "Card / Transfer",
      paid: true,
      subtotal: 6500,
      delivery: 500,
      service: 325,
      fee: 825,
      items: [
        { name: "Jollof Rice & Chicken", qty: 1, price: 2500, menuId: menuIdByName.get("Jollof Rice & Chicken") },
        { name: "Amala, Ewedu & Gbegiri", qty: 2, price: 2000, menuId: menuIdByName.get("Amala, Ewedu & Gbegiri") },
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
      riderId: riderIdByName.get("Sola B."),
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
        { name: "43\" Smart TV", qty: 1, price: 215000, productId: productIdByName.get("43\" Smart TV") },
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
        { name: "Chicken Burger", qty: 1, price: 3000, menuId: menuIdByName.get("Chicken Burger") },
        { name: "Fried Chicken & Chips", qty: 1, price: 3500, menuId: menuIdByName.get("Fried Chicken & Chips") },
      ],
      history: ["New"],
      createdAt: now - 20 * 60 * 1000,
      note: "No onions on the burger, please.",
    },
  ];

  const batch = db.batch();
  for (const order of orders) {
    const orderId = newId("o");
    const total = order.subtotal + order.fee;
    const step = Math.max(
      4 * 60 * 1000,
      Math.floor((Date.now() - order.createdAt) / (order.history.length + 1)),
    );

    batch.set(db.collection(COLLECTIONS.orders).doc(orderId), {
      orderNo: order.no,
      type: order.type,
      customerName: order.name,
      customerPhone: order.phone,
      customerAddress: order.address,
      vendorId: order.vendorId ?? null,
      riderId: order.riderId ?? null,
      status: order.status,
      payMethod: order.pay,
      isPaid: order.paid ? 1 : 0,
      subtotal: order.subtotal,
      fee: order.fee,
      total,
      deliveryFee: order.delivery ?? order.fee,
      serviceFee: order.service ?? 0,
      pickupAddress: order.pickup ?? null,
      dropoffAddress: order.dropoff ?? null,
      senderPhone: order.senderPhone ?? null,
      receiverName: order.receiverName ?? null,
      receiverPhone: order.receiverPhone ?? null,
      note: order.note ?? null,
      orderMode: order.mode ?? null,
      createdAt: order.createdAt,
      updatedAt: order.createdAt,
      items: order.items.map((item) => ({
        id: newId("oi"),
        name: item.name,
        qty: item.qty,
        price: item.price,
        menuItemId: item.menuId ?? null,
        productId: item.productId ?? null,
      })),
      history: order.history.map((status, index) => ({
        id: newId("h"),
        status,
        note: null,
        createdAt: order.createdAt + step * index,
      })),
    });
  }
  await batch.commit();
}

async function runSeed() {
  const db = getFirestoreDb();
  const settingsRef = db.collection(COLLECTIONS.settings).doc(SETTINGS_DOC);
  const settingsSnap = await settingsRef.get();

  let refs = {
    menuIdByName: new Map<string, string>(),
    productIdByName: new Map<string, string>(),
    riderIdByName: new Map<string, string>(),
  };

  if (!settingsSnap.exists) {
    refs = await seedCatalogue(db);
  }

  const existingOrders = await db.collection(COLLECTIONS.orders).limit(1).get();
  if (!existingOrders.empty) return;
  if (!demoOrdersEnabled()) return;

  if (refs.riderIdByName.size === 0) {
    // Catalogue already existed but we still need menu/product/rider ids for demo orders.
    const [menus, products, riders] = await Promise.all([
      db.collection(COLLECTIONS.menuItems).get(),
      db.collection(COLLECTIONS.products).get(),
      db.collection(COLLECTIONS.riders).get(),
    ]);
    for (const doc of menus.docs) refs.menuIdByName.set(doc.get("name"), doc.id);
    for (const doc of products.docs) refs.productIdByName.set(doc.get("name"), doc.id);
    for (const doc of riders.docs) refs.riderIdByName.set(doc.get("name"), doc.id);
  }

  await seedOrders(db, refs);
}

let seedPromise: Promise<void> | null = null;

/** Seeds settings + catalogue once per server instance, then demo orders if the DB is empty. */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      // Allow a later request to retry after a transient failure.
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

/** Wipes demo/transaction data but keeps the catalogue and settings. */
export async function resetDemoData() {
  const db = getFirestoreDb();
  const orders = await db.collection(COLLECTIONS.orders).get();
  const batch = db.batch();
  for (const doc of orders.docs) batch.delete(doc.ref);
  await batch.commit();

  const [menus, products, riders] = await Promise.all([
    db.collection(COLLECTIONS.menuItems).get(),
    db.collection(COLLECTIONS.products).get(),
    db.collection(COLLECTIONS.riders).get(),
  ]);
  const refs = {
    menuIdByName: new Map<string, string>(),
    productIdByName: new Map<string, string>(),
    riderIdByName: new Map<string, string>(),
  };
  for (const doc of menus.docs) refs.menuIdByName.set(doc.get("name"), doc.id);
  for (const doc of products.docs) refs.productIdByName.set(doc.get("name"), doc.id);
  for (const doc of riders.docs) refs.riderIdByName.set(doc.get("name"), doc.id);

  if (demoOrdersEnabled()) await seedOrders(db, refs);
}
