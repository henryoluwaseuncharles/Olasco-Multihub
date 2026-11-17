import type { Firestore, WriteBatch } from "firebase-admin/firestore";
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
  foodVendorCatalogVersion: 4,
};

const FOOD_VENDORS = [
  { id: "v_alata_milk_honey", name: "Alata Milk and Honey", cuisine: "Local dishes", emoji: "🍲" },
  { id: "v_wa_wewo", name: "Wa Wewo", cuisine: "African & continental", emoji: "🍛" },
  { id: "v_item7go", name: "Item7go", cuisine: "Meals & shawarma", emoji: "🍽️" },
] as const;

const ADDITIONAL_FOOD_VENDORS = [
  { id: "v_kinora", name: "Kinora", cuisine: "Afro-American & homeland meals", emoji: "🍽️" },
  { id: "v_tito_gate", name: "Tito Gate", cuisine: "Bakery, meals & drinks", emoji: "🥐" },
  { id: "v_danjuma", name: "Danjuma", cuisine: "Bakery & drinks", emoji: "🥖" },
  { id: "v_august_brothers", name: "August Brothers", cuisine: "Meals, grills & pizza", emoji: "🍗" },
  { id: "v_perozona", name: "Perozona", cuisine: "Pizza, burgers & meals", emoji: "🍕" },
] as const;

const FOOD_MENU: { vendorId: string; name: string; price: number }[] = [
  ...["Amala", "Semo", "Eba", "Fufu"].map((name) => ({
    vendorId: "v_alata_milk_honey",
    name,
    price: 400,
  })),
  { vendorId: "v_alata_milk_honey", name: "Iyan", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "White rice", price: 400 },
  { vendorId: "v_alata_milk_honey", name: "Beans", price: 400 },
  { vendorId: "v_alata_milk_honey", name: "Jollof rice", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Fried rice", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Stir-fry spaghetti", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Plantain (3 pieces)", price: 200 },
  { vendorId: "v_alata_milk_honey", name: "Beef", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Assorted meat", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Boiled egg", price: 400 },
  { vendorId: "v_alata_milk_honey", name: "Fried meat", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Goat meat", price: 1500 },
  { vendorId: "v_alata_milk_honey", name: "Assorted goat meat", price: 1000 },
  { vendorId: "v_alata_milk_honey", name: "Ponmo", price: 500 },
  { vendorId: "v_alata_milk_honey", name: "Titus fish (small)", price: 2000 },
  { vendorId: "v_alata_milk_honey", name: "Titus fish (large)", price: 2500 },
  { vendorId: "v_alata_milk_honey", name: "Peppered panla", price: 1500 },
  { vendorId: "v_alata_milk_honey", name: "Takeaway pack (small)", price: 200 },
  { vendorId: "v_alata_milk_honey", name: "Takeaway pack (large)", price: 300 },
  { vendorId: "v_wa_wewo", name: "Jollof rice", price: 600 },
  { vendorId: "v_wa_wewo", name: "Fried rice", price: 600 },
  { vendorId: "v_wa_wewo", name: "Porridge yam", price: 800 },
  { vendorId: "v_wa_wewo", name: "Wanke", price: 700 },
  { vendorId: "v_wa_wewo", name: "White rice", price: 500 },
  { vendorId: "v_wa_wewo", name: "Native rice", price: 700 },
  { vendorId: "v_wa_wewo", name: "Beans", price: 900 },
  { vendorId: "v_wa_wewo", name: "Beans porridge", price: 900 },
  { vendorId: "v_wa_wewo", name: "Yam", price: 500 },
  { vendorId: "v_wa_wewo", name: "Egg sauce", price: 500 },
  { vendorId: "v_wa_wewo", name: "Fish sauce", price: 1200 },
  { vendorId: "v_wa_wewo", name: "Jollof pasta", price: 700 },
  { vendorId: "v_wa_wewo", name: "White pasta", price: 450 },
  { vendorId: "v_wa_wewo", name: "Jollof macaroni", price: 700 },
  { vendorId: "v_wa_wewo", name: "Moin moin (small)", price: 400 },
  { vendorId: "v_wa_wewo", name: "Moin moin (large)", price: 1000 },
  { vendorId: "v_wa_wewo", name: "Salad", price: 600 },
  { vendorId: "v_wa_wewo", name: "Plantain (one piece)", price: 200 },
  { vendorId: "v_wa_wewo", name: "Amala, eba or semo", price: 500 },
  { vendorId: "v_wa_wewo", name: "Poundo yam", price: 600 },
  { vendorId: "v_wa_wewo", name: "Soup", price: 500 },
  { vendorId: "v_item7go", name: "Plate with chicken", price: 3500 },
  { vendorId: "v_item7go", name: "Plate with beef", price: 2300 },
  { vendorId: "v_item7go", name: "Plate with fish", price: 3200 },
  { vendorId: "v_item7go", name: "Plate with croaker fish", price: 4500 },
  { vendorId: "v_item7go", name: "Extra chicken", price: 1500 },
  { vendorId: "v_item7go", name: "Extra rice", price: 1000 },
  { vendorId: "v_item7go", name: "Extra plantain", price: 300 },
  { vendorId: "v_item7go", name: "Extra fish", price: 1200 },
  { vendorId: "v_item7go", name: "Croaker fish", price: 2500 },
  { vendorId: "v_item7go", name: "Extra beef", price: 300 },
  { vendorId: "v_item7go", name: "Beef shawarma", price: 3200 },
  { vendorId: "v_item7go", name: "Chicken shawarma", price: 3500 },
  { vendorId: "v_item7go", name: "Coleslaw", price: 500 },
];

const ADDITIONAL_FOOD_MENU: { vendorId: string; name: string; price: number }[] = [
  { vendorId: "v_kinora", name: "Asun skewers with pineapple glaze", price: 3000 },
  { vendorId: "v_kinora", name: "Plantain boat", price: 2500 },
  { vendorId: "v_kinora", name: "Smash burgers", price: 3500 },
  { vendorId: "v_kinora", name: "Meat pie", price: 1000 },
  { vendorId: "v_kinora", name: "Coconut puff-puff with pineapple glaze", price: 2000 },
  { vendorId: "v_kinora", name: "Banana bread slice", price: 2000 },
  { vendorId: "v_kinora", name: "Red velvet cake", price: 2000 },
  { vendorId: "v_kinora", name: "Pineapple-ginger juice", price: 3000 },
  { vendorId: "v_kinora", name: "Coconut-banana smoothie", price: 3500 },
  { vendorId: "v_kinora", name: "Tigernut drink", price: 3500 },
  { vendorId: "v_kinora", name: "Chapman Royale", price: 2500 },
  { vendorId: "v_kinora", name: "Zobo Mojito (minimum order 10)", price: 2500 },
  { vendorId: "v_kinora", name: "Earl Grey Lemonade (minimum order 10)", price: 2500 },
  { vendorId: "v_kinora", name: "Sausage roll", price: 800 },
  { vendorId: "v_kinora", name: "Chi Exotic drink", price: 1000 },
  { vendorId: "v_kinora", name: "Maltina", price: 800 },
  { vendorId: "v_kinora", name: "Schweppes", price: 700 },
  { vendorId: "v_kinora", name: "Coca-Cola", price: 700 },
  { vendorId: "v_kinora", name: "Fanta", price: 700 },
  { vendorId: "v_kinora", name: "FreshYo", price: 800 },
  { vendorId: "v_kinora", name: "Bottled water", price: 300 },
  { vendorId: "v_kinora", name: "Yoghurt", price: 2500 },
  { vendorId: "v_kinora", name: "Chi Exotic drink (big)", price: 2500 },
  { vendorId: "v_kinora", name: "Chef Priz's chicken soup", price: 3500 },
  { vendorId: "v_kinora", name: "Stir-fry pasta", price: 4000 },
  { vendorId: "v_kinora", name: "Chinese fried rice with shrimps", price: 7000 },
  { vendorId: "v_kinora", name: "Stir-fry vermicelli noodles with shrimps", price: 6000 },
  { vendorId: "v_kinora", name: "Creamy penne pasta with shredded chicken", price: 8000 },
  { vendorId: "v_kinora", name: "Creamy shrimps fettuccine pasta", price: 15000 },
  { vendorId: "v_kinora", name: "Grilled chicken & chips", price: 6000 },
  { vendorId: "v_kinora", name: "Penne jollof pasta", price: 7000 },
  { vendorId: "v_kinora", name: "Coconut jollof rice", price: 3500 },
  { vendorId: "v_kinora", name: "Asun fried rice", price: 4000 },
  { vendorId: "v_kinora", name: "Smokey Ofada fried rice with shrimps", price: 6000 },
  { vendorId: "v_kinora", name: "Coconut asun pasta", price: 3500 },
  { vendorId: "v_kinora", name: "Jollof rice", price: 3000 },
  { vendorId: "v_kinora", name: "Pepper soup with goat meat", price: 4000 },
  { vendorId: "v_kinora", name: "Pepper soup with fish", price: 4000 },
  { vendorId: "v_kinora", name: "Pepper soup with chicken", price: 4000 },
  { vendorId: "v_kinora", name: "Coconut rice and shredded beef", price: 4000 },
  { vendorId: "v_kinora", name: "Native rice", price: 8000 },
  { vendorId: "v_kinora", name: "White rice & vegetable", price: 6000 },
  { vendorId: "v_kinora", name: "Pineapple cabbage salad", price: 2000 },
  { vendorId: "v_kinora", name: "Coleslaw with lemon and mint", price: 2000 },
  { vendorId: "v_kinora", name: "Chicken (small)", price: 2000 },
  { vendorId: "v_kinora", name: "Chicken (large)", price: 4000 },
  { vendorId: "v_kinora", name: "Chicken (extra large)", price: 5000 },
  { vendorId: "v_kinora", name: "Fish", price: 2000 },
  { vendorId: "v_kinora", name: "Beef", price: 2000 },
  { vendorId: "v_kinora", name: "Goat meat", price: 2000 },
  { vendorId: "v_kinora", name: "Turkey (small)", price: 3000 },
  { vendorId: "v_kinora", name: "Turkey (medium)", price: 5000 },
  { vendorId: "v_kinora", name: "Turkey (large)", price: 7000 },
  { vendorId: "v_tito_gate", name: "Doughnut", price: 500 },
  { vendorId: "v_tito_gate", name: "Jam/milky doughnut", price: 1200 },
  { vendorId: "v_tito_gate", name: "Meat pie", price: 1000 },
  { vendorId: "v_tito_gate", name: "Half-litre regular drink", price: 1900 },
  { vendorId: "v_tito_gate", name: "Chicken pie", price: 1100 },
  { vendorId: "v_tito_gate", name: "Egg roll", price: 800 },
  { vendorId: "v_tito_gate", name: "Palmier", price: 500 },
  { vendorId: "v_tito_gate", name: "Sausage roll", price: 500 },
  { vendorId: "v_tito_gate", name: "Tito special", price: 800 },
  { vendorId: "v_tito_gate", name: "Fruit cake", price: 1500 },
  { vendorId: "v_tito_gate", name: "Prawn cracker", price: 400 },
  { vendorId: "v_tito_gate", name: "Care pack", price: 2200 },
  { vendorId: "v_tito_gate", name: "Slice cake", price: 900 },
  { vendorId: "v_tito_gate", name: "Cake parfait", price: 1500 },
  { vendorId: "v_tito_gate", name: "Shawarma", price: 3500 },
  { vendorId: "v_tito_gate", name: "Vegetable salad", price: 500 },
  { vendorId: "v_tito_gate", name: "Portion of rice", price: 600 },
  { vendorId: "v_tito_gate", name: "Cupcake", price: 500 },
  { vendorId: "v_tito_gate", name: "Chicken", price: 2000 },
  { vendorId: "v_tito_gate", name: "Beef", price: 600 },
  { vendorId: "v_tito_gate", name: "35cl juice", price: 1000 },
  { vendorId: "v_tito_gate", name: "60cl juice", price: 1700 },
  { vendorId: "v_tito_gate", name: "Drinks", price: 700 },
  { vendorId: "v_tito_gate", name: "5alive", price: 2300 },
  { vendorId: "v_tito_gate", name: "Monster", price: 1500 },
  { vendorId: "v_tito_gate", name: "Exotic drink", price: 2500 },
  { vendorId: "v_tito_gate", name: "330ml Predator", price: 1300 },
  { vendorId: "v_tito_gate", name: "1-litre regular drink", price: 700 },
  { vendorId: "v_tito_gate", name: "1-litre fura", price: 3200 },
  { vendorId: "v_tito_gate", name: "Half-litre fura", price: 1900 },
  { vendorId: "v_tito_gate", name: "1-litre fura (large)", price: 3400 },
  { vendorId: "v_tito_gate", name: "60cl fura", price: 600 },
  { vendorId: "v_tito_gate", name: "60cl vanilla", price: 2400 },
  { vendorId: "v_tito_gate", name: "330ml Greek yoghurt", price: 2500 },
  { vendorId: "v_tito_gate", name: "Parfait", price: 2100 },
  { vendorId: "v_tito_gate", name: "Big parfait", price: 4000 },
  { vendorId: "v_tito_gate", name: "Diet drink", price: 1900 },
  { vendorId: "v_tito_gate", name: "Big ice cream", price: 2500 },
  { vendorId: "v_tito_gate", name: "330ml ice cream", price: 2000 },
  { vendorId: "v_tito_gate", name: "Tito special ice cream", price: 1500 },
  { vendorId: "v_tito_gate", name: "150ml Frosty", price: 1200 },
  { vendorId: "v_tito_gate", name: "550ml Frosty bite", price: 3500 },
  { vendorId: "v_tito_gate", name: "Fantasy", price: 1500 },
  { vendorId: "v_tito_gate", name: "Supreme", price: 3300 },
  { vendorId: "v_tito_gate", name: "Malt", price: 900 },
  { vendorId: "v_tito_gate", name: "Table water", price: 300 },
  { vendorId: "v_tito_gate", name: "Takeaway", price: 350 },
  { vendorId: "v_tito_gate", name: "Fearless", price: 700 },
  { vendorId: "v_danjuma", name: "Meat pie", price: 800 },
  { vendorId: "v_danjuma", name: "Crispy", price: 1000 },
  { vendorId: "v_danjuma", name: "Egg roll", price: 500 },
  { vendorId: "v_danjuma", name: "Doughnut", price: 300 },
  { vendorId: "v_danjuma", name: "Chicken pie", price: 1000 },
  { vendorId: "v_danjuma", name: "Moi moi", price: 500 },
  { vendorId: "v_danjuma", name: "Beef roll", price: 500 },
  { vendorId: "v_danjuma", name: "Bachelor bread", price: 1200 },
  { vendorId: "v_danjuma", name: "Delight loaf", price: 800 },
  { vendorId: "v_danjuma", name: "Milk bite", price: 1500 },
  { vendorId: "v_danjuma", name: "Dome bread", price: 800 },
  { vendorId: "v_danjuma", name: "Valina bread", price: 1000 },
  { vendorId: "v_danjuma", name: "Family bread", price: 1000 },
  { vendorId: "v_danjuma", name: "Sweet/milk", price: 1000 },
  { vendorId: "v_danjuma", name: "Box bread", price: 1000 },
  { vendorId: "v_danjuma", name: "Sardine carton", price: 1500 },
  { vendorId: "v_danjuma", name: "Milk and more", price: 1500 },
  { vendorId: "v_danjuma", name: "Burger bread", price: 1500 },
  { vendorId: "v_danjuma", name: "Drum bread", price: 1500 },
  { vendorId: "v_danjuma", name: "Choco bread", price: 1000 },
  { vendorId: "v_danjuma", name: "Fruit and bread", price: 2000 },
  { vendorId: "v_danjuma", name: "Sardine bread", price: 2000 },
  { vendorId: "v_danjuma", name: "Milk bread", price: 1000 },
  { vendorId: "v_danjuma", name: "Hollandia", price: 2200 },
  { vendorId: "v_danjuma", name: "Fresyo", price: 2000 },
  { vendorId: "v_danjuma", name: "Exotic", price: 2200 },
  { vendorId: "v_danjuma", name: "Chivita", price: 2200 },
  { vendorId: "v_danjuma", name: "Monster", price: 1400 },
  { vendorId: "v_danjuma", name: "Zobo (small)", price: 500 },
  { vendorId: "v_danjuma", name: "Zobo (large)", price: 700 },
  { vendorId: "v_danjuma", name: "Big Purpy", price: 1500 },
  { vendorId: "v_danjuma", name: "San yogurt", price: 4500 },
  { vendorId: "v_danjuma", name: "Bottled water", price: 300 },
  { vendorId: "v_danjuma", name: "Viju milk", price: 800 },
  { vendorId: "v_danjuma", name: "Small Exotic", price: 300 },
  { vendorId: "v_danjuma", name: "Small Salive", price: 600 },
  { vendorId: "v_danjuma", name: "Small Fresyo", price: 800 },
  { vendorId: "v_danjuma", name: "Small Zoza", price: 600 },
  { vendorId: "v_danjuma", name: "Big Zoza", price: 1500 },
  { vendorId: "v_august_brothers", name: "Jollof rice (per portion)", price: 1000 },
  { vendorId: "v_august_brothers", name: "Fried rice (per portion)", price: 1000 },
  { vendorId: "v_august_brothers", name: "Village rice (per portion)", price: 1200 },
  { vendorId: "v_august_brothers", name: "Pasta (per portion)", price: 1500 },
  { vendorId: "v_august_brothers", name: "August creamy pasta (per portion)", price: 1500 },
  { vendorId: "v_august_brothers", name: "Turkey", price: 6000 },
  { vendorId: "v_august_brothers", name: "Chicken breast", price: 4500 },
  { vendorId: "v_august_brothers", name: "Chicken lap", price: 4000 },
  { vendorId: "v_august_brothers", name: "Chicken drumstick", price: 2500 },
  { vendorId: "v_august_brothers", name: "Beef", price: 1000 },
  { vendorId: "v_august_brothers", name: "Boiled egg", price: 500 },
  { vendorId: "v_august_brothers", name: "Shawarma (regular)", price: 3700 },
  { vendorId: "v_august_brothers", name: "Shawarma (jumbo)", price: 5000 },
  { vendorId: "v_august_brothers", name: "Chicken pie", price: 1000 },
  { vendorId: "v_august_brothers", name: "Sausage mixed roll", price: 700 },
  { vendorId: "v_august_brothers", name: "Fanta, Coke or Schweppes", price: 700 },
  { vendorId: "v_august_brothers", name: "Sosa/Pulpy", price: 600 },
  { vendorId: "v_august_brothers", name: "Exotic/Active", price: 2000 },
  { vendorId: "v_august_brothers", name: "Water", price: 300 },
  { vendorId: "v_august_brothers", name: "Pizza (standard)", price: 8000 },
  { vendorId: "v_august_brothers", name: "Pizza (large)", price: 9500 },
  { vendorId: "v_perozona", name: "Medium pizza", price: 10000 },
  { vendorId: "v_perozona", name: "Large pizza", price: 12500 },
  { vendorId: "v_perozona", name: "Chairman pizza", price: 15000 },
  { vendorId: "v_perozona", name: "Single chicken burger", price: 8500 },
  { vendorId: "v_perozona", name: "Double chicken burger", price: 10500 },
  { vendorId: "v_perozona", name: "Chicken", price: 4000 },
  { vendorId: "v_perozona", name: "Pasta with chicken", price: 7000 },
  { vendorId: "v_perozona", name: "Chicken and chips", price: 6500 },
  { vendorId: "v_perozona", name: "Jollof rice and chicken", price: 6000 },
];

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

  [...FOOD_VENDORS, ...ADDITIONAL_FOOD_VENDORS].forEach((vendor, index) => {
    batch.set(db.collection(COLLECTIONS.vendors).doc(vendor.id), {
      ...vendor,
      eta: "25-35",
      rating: 4.5,
      image: null,
      isOpen: 1,
      sort: index,
    });
  });

  const menuIdByName = new Map<string, string>();
  [...FOOD_MENU, ...ADDITIONAL_FOOD_MENU].forEach(({ vendorId, name, price }, index) => {
    const itemId = newId("m");
    menuIdByName.set(`${vendorId}:${name}`, itemId);
    batch.set(db.collection(COLLECTIONS.menuItems).doc(itemId), {
      vendorId,
      name,
      price,
      description: null,
      isAvailable: 1,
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

function normalizeVendorName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function syncFoodVendorCatalog(db: Firestore, settings: Record<string, unknown>) {
  if (Number(settings.foodVendorCatalogVersion ?? 0) >= 2) return;

  const [vendorsSnap, menusSnap, ordersSnap] = await Promise.all([
    db.collection(COLLECTIONS.vendors).get(),
    db.collection(COLLECTIONS.menuItems).get(),
    db.collection(COLLECTIONS.orders).get(),
  ]);
  const vendorsByName = new Map(
    vendorsSnap.docs.map((doc) => [normalizeVendorName(String(doc.get("name") ?? "")), doc]),
  );
  const matchedVendorIds = new Set<string>();
  const vendorIds = new Map<string, string>();

  for (const vendor of FOOD_VENDORS) {
    const existing = vendorsByName.get(normalizeVendorName(vendor.name));
    const id = existing?.id ?? vendor.id;
    vendorIds.set(vendor.id, id);
    if (existing) matchedVendorIds.add(existing.id);
  }

  const operations: ((batch: WriteBatch) => void)[] = [];
  for (const doc of vendorsSnap.docs) {
    if (matchedVendorIds.has(doc.id)) continue;
    operations.push((batch) => batch.delete(doc.ref));
  }
  for (const vendor of FOOD_VENDORS) {
    const id = vendorIds.get(vendor.id)!;
    const existing = vendorsByName.get(normalizeVendorName(vendor.name));
    const data = existing?.data() ?? {};
    operations.push((batch) =>
      batch.set(
        db.collection(COLLECTIONS.vendors).doc(id),
        {
          name: vendor.name,
          cuisine: vendor.cuisine,
          eta: String(data.eta ?? "25-35"),
          rating: Number(data.rating ?? 4.5),
          emoji: vendor.emoji,
          image: data.image ?? null,
          isOpen: Number(data.isOpen ?? 1),
          sort: FOOD_VENDORS.indexOf(vendor),
        },
        { merge: true },
      ),
    );
  }
  for (const doc of menusSnap.docs) operations.push((batch) => batch.delete(doc.ref));

  const menuSort = new Map<string, number>();
  FOOD_MENU.forEach((item, index) => {
    const vendorId = vendorIds.get(item.vendorId)!;
    const sort = menuSort.get(vendorId) ?? 0;
    menuSort.set(vendorId, sort + 1);
    operations.push((batch) =>
      batch.set(db.collection(COLLECTIONS.menuItems).doc(`${vendorId}_menu_${sort}`), {
        vendorId,
        name: item.name,
        description: null,
        price: item.price,
        isAvailable: 1,
        sort,
      }),
    );
  });

  const oldVendorNames = new Map(
    vendorsSnap.docs
      .filter((doc) => !matchedVendorIds.has(doc.id))
      .map((doc) => [doc.id, String(doc.get("name") ?? "")]),
  );
  for (const order of ordersSnap.docs) {
    const data = order.data();
    const vendorName = oldVendorNames.get(String(data.vendorId ?? ""));
    if (vendorName && !data.vendorName) {
      operations.push((batch) => batch.update(order.ref, { vendorName }));
    }
  }

  for (let offset = 0; offset < operations.length; offset += 400) {
    const batch = db.batch();
    operations.slice(offset, offset + 400).forEach((operation) => operation(batch));
    await batch.commit();
  }
  await db
    .collection(COLLECTIONS.settings)
    .doc(SETTINGS_DOC)
    .set({ foodVendorCatalogVersion: 2 }, { merge: true });
}

async function addAdditionalFoodVendors(db: Firestore) {
  const [vendorsSnap, menusSnap] = await Promise.all([
    db.collection(COLLECTIONS.vendors).get(),
    db.collection(COLLECTIONS.menuItems).get(),
  ]);
  const vendorsByName = new Map(
    vendorsSnap.docs.map((doc) => [normalizeVendorName(String(doc.get("name") ?? "")), doc]),
  );
  const vendorIds = new Map<string, string>();
  const operations: ((batch: WriteBatch) => void)[] = [];

  ADDITIONAL_FOOD_VENDORS.forEach((vendor, index) => {
    const existing = vendorsByName.get(normalizeVendorName(vendor.name));
    const id = existing?.id ?? vendor.id;
    vendorIds.set(vendor.id, id);
    if (!existing) {
      operations.push((batch) =>
        batch.set(db.collection(COLLECTIONS.vendors).doc(id), {
          ...vendor,
          eta: "25-35",
          rating: 4.5,
          image: null,
          isOpen: 1,
          sort: FOOD_VENDORS.length + index,
        }),
      );
    }
  });

  const existingMenusByVendor = new Map<string, Set<string>>();
  for (const doc of menusSnap.docs) {
    const vendorId = String(doc.get("vendorId") ?? "");
    const names = existingMenusByVendor.get(vendorId) ?? new Set<string>();
    names.add(normalizeVendorName(String(doc.get("name") ?? "")));
    existingMenusByVendor.set(vendorId, names);
  }

  const sortByVendor = new Map<string, number>();
  ADDITIONAL_FOOD_MENU.forEach((item, index) => {
    const vendorId = vendorIds.get(item.vendorId)!;
    const sort = sortByVendor.get(vendorId) ?? 0;
    sortByVendor.set(vendorId, sort + 1);
    if (existingMenusByVendor.get(vendorId)?.has(normalizeVendorName(item.name))) return;
    operations.push((batch) =>
      batch.set(db.collection(COLLECTIONS.menuItems).doc(`${vendorId}_menu_${sort}`), {
        vendorId,
        name: item.name,
        description: null,
        price: item.price,
        isAvailable: 1,
        sort,
      }),
    );
  });

  for (let offset = 0; offset < operations.length; offset += 400) {
    const batch = db.batch();
    operations.slice(offset, offset + 400).forEach((operation) => operation(batch));
    await batch.commit();
  }
  await db
    .collection(COLLECTIONS.settings)
    .doc(SETTINGS_DOC)
    .set({ foodVendorCatalogVersion: 4 }, { merge: true });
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
      vendorId: "v_alata_milk_honey",
      riderId: riderIdByName.get("Tunde A."),
      status: "Delivered",
      pay: "Card / Transfer",
      paid: true,
      subtotal: 1300,
      delivery: 500,
      service: 65,
      fee: 565,
      items: [
        { name: "Jollof rice", qty: 1, price: 500, menuId: menuIdByName.get("v_alata_milk_honey:Jollof rice") },
        { name: "Amala", qty: 2, price: 400, menuId: menuIdByName.get("v_alata_milk_honey:Amala") },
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
      vendorId: "v_wa_wewo",
      status: "New",
      pay: "Pay on delivery",
      paid: false,
      subtotal: 1200,
      delivery: 500,
      service: 60,
      fee: 560,
      items: [
        { name: "Jollof rice", qty: 1, price: 600, menuId: menuIdByName.get("v_wa_wewo:Jollof rice") },
        { name: "Fried rice", qty: 1, price: 600, menuId: menuIdByName.get("v_wa_wewo:Fried rice") },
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
  } else {
    const catalogVersion = Number(settingsSnap.get("foodVendorCatalogVersion") ?? 0);
    if (catalogVersion < 2) await syncFoodVendorCatalog(db, settingsSnap.data() ?? {});
    if (catalogVersion < 4) await addAdditionalFoodVendors(db);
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
