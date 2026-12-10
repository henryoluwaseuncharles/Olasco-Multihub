import { FieldValue, type Firestore, type QueryDocumentSnapshot, type WriteBatch } from "firebase-admin/firestore";
import { COLLECTIONS, getFirestoreDb, newId, SETTINGS_DOC } from "./firebase";

const DEFAULT_SETTINGS = {
  whatsapp: "08071472771",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "2026",
  foodVendorCatalogVersion: 6,
};

export const FOOD_VENDORS = [
  { id: "v_alata_milk_honey", name: "Alata Milk and Honey", cuisine: "Local dishes", emoji: "🍲" },
  { id: "v_wa_wewo", name: "Wa Wewo", cuisine: "African & continental", emoji: "🍛" },
  { id: "v_item7go", name: "Item7go", cuisine: "Meals & shawarma", emoji: "🍽️" },
] as const;

export const ADDITIONAL_FOOD_VENDORS = [
  { id: "v_kinora", name: "Kinora", cuisine: "Afro-American & homeland meals", emoji: "???" },
  { id: "v_tito_gate", name: "Tito Gate", cuisine: "Bakery, meals & drinks", emoji: "??" },
  { id: "v_danjuma", name: "Danjuma", cuisine: "Bakery & drinks", emoji: "??" },
  { id: "v_august_brothers", name: "August Brothers", cuisine: "Meals, grills & pizza", emoji: "??" },
  { id: "v_perozona", name: "Perozona", cuisine: "Pizza, burgers & meals", emoji: "??" },
  { id: "v_bite_more", name: "Bite More", cuisine: "Meals, pastries & drinks", emoji: "??" },
  { id: "v_brent", name: "Brent", cuisine: "Meals, grills & pastries", emoji: "??" },
  { id: "v_chicken_republic", name: "Chicken Republic", cuisine: "Chicken, rice & meals", emoji: "??" },
  { id: "v_alice_place", name: "Alice Place", cuisine: "Rice, soups, pastries & drinks", emoji: "??" },
] as const;

export const FOOD_MENU: { vendorId: string; name: string; price: number }[] = [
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

export const ADDITIONAL_FOOD_MENU: { vendorId: string; name: string; price: number }[] = [
  { vendorId: "v_kinora", name: "Asun skewers with pineapple glaze", price: 3000 },
  { vendorId: "v_kinora", name: "Plantain boat", price: 2500 },
  { vendorId: "v_kinora", name: "Smash burgers", price: 3500 },
  { vendorId: "v_kinora", name: "Meat pie", price: 1000 },
  { vendorId: "v_kinora", name: "Special zobo", price: 1500 },

  { vendorId: "v_tito_gate", name: "Doughnut", price: 500 },
  { vendorId: "v_tito_gate", name: "Jam/Milky Doughnut", price: 1200 },
  { vendorId: "v_tito_gate", name: "Meat Pie", price: 1000 },
  { vendorId: "v_tito_gate", name: "? Litre Regular", price: 1900 },
  { vendorId: "v_tito_gate", name: "Chicken Pie", price: 1100 },
  { vendorId: "v_tito_gate", name: "Egg Roll", price: 800 },
  { vendorId: "v_tito_gate", name: "Palmier", price: 500 },
  { vendorId: "v_tito_gate", name: "Sausage Roll", price: 500 },
  { vendorId: "v_tito_gate", name: "Tito Special", price: 800 },
  { vendorId: "v_tito_gate", name: "Fruit Cake", price: 1500 },
  { vendorId: "v_tito_gate", name: "Prawn Cracker", price: 400 },
  { vendorId: "v_tito_gate", name: "Care-pack", price: 2200 },
  { vendorId: "v_tito_gate", name: "Slice Cake", price: 900 },
  { vendorId: "v_tito_gate", name: "Cake Parfait", price: 1500 },
  { vendorId: "v_tito_gate", name: "Shawarma", price: 3500 },
  { vendorId: "v_tito_gate", name: "Vegetable Salad", price: 500 },
  { vendorId: "v_tito_gate", name: "Portion of Rice", price: 600 },
  { vendorId: "v_tito_gate", name: "Cupcake", price: 500 },
  { vendorId: "v_tito_gate", name: "Chicken", price: 2000 },
  { vendorId: "v_tito_gate", name: "Beef", price: 600 },
  { vendorId: "v_tito_gate", name: "35cl Juice", price: 1000 },
  { vendorId: "v_tito_gate", name: "60cl Juice", price: 1700 },
  { vendorId: "v_tito_gate", name: "Drinks", price: 700 },
  { vendorId: "v_tito_gate", name: "5 Alive", price: 2300 },
  { vendorId: "v_tito_gate", name: "Monster", price: 1500 },
  { vendorId: "v_tito_gate", name: "Exotic", price: 2500 },
  { vendorId: "v_tito_gate", name: "330ml Predator", price: 1300 },
  { vendorId: "v_tito_gate", name: "Predator", price: 700 },
  { vendorId: "v_tito_gate", name: "Malt", price: 900 },
  { vendorId: "v_tito_gate", name: "Table Water", price: 300 },
  { vendorId: "v_tito_gate", name: "Fearless", price: 700 },
  { vendorId: "v_tito_gate", name: "1 Litre Regular", price: 3200 },
  { vendorId: "v_tito_gate", name: "? Litre Fura", price: 1900 },
  { vendorId: "v_tito_gate", name: "1 Litre Fura", price: 3400 },
  { vendorId: "v_tito_gate", name: "? Litre Fura Scoopme", price: 2200 },
  { vendorId: "v_tito_gate", name: "330ml Greek", price: 2500 },
  { vendorId: "v_tito_gate", name: "Parfait", price: 2100 },
  { vendorId: "v_tito_gate", name: "Big Parfait", price: 4000 },
  { vendorId: "v_tito_gate", name: "Diet", price: 1900 },
  { vendorId: "v_tito_gate", name: "Big Ice Cream", price: 2500 },
  { vendorId: "v_tito_gate", name: "330ml Ice Cream", price: 2000 },
  { vendorId: "v_tito_gate", name: "Tito Special Ice Cream", price: 1500 },
  { vendorId: "v_tito_gate", name: "150ml Frosty", price: 1200 },
  { vendorId: "v_tito_gate", name: "550ml Frosty Bite", price: 3500 },
  { vendorId: "v_tito_gate", name: "Fantasy", price: 1500 },
  { vendorId: "v_tito_gate", name: "Supreme", price: 3300 },
  { vendorId: "v_tito_gate", name: "Takeaway", price: 350 },

  { vendorId: "v_bite_more", name: "Chicken Pie", price: 1000 },
  { vendorId: "v_bite_more", name: "Meat Pie", price: 800 },
  { vendorId: "v_bite_more", name: "Sauce", price: 700 },
  { vendorId: "v_bite_more", name: "Scotch Egg", price: 500 },
  { vendorId: "v_bite_more", name: "Donut", price: 500 },
  { vendorId: "v_bite_more", name: "Croissant", price: 500 },
  { vendorId: "v_bite_more", name: "Chicken Pepper", price: 3000 },
  { vendorId: "v_bite_more", name: "Fried Chicken", price: 2000 },
  { vendorId: "v_bite_more", name: "Fried Pepper Chicken", price: 2500 },
  { vendorId: "v_bite_more", name: "Goat Meat", price: 1800 },
  { vendorId: "v_bite_more", name: "Hake Fish (Small)", price: 4000 },
  { vendorId: "v_bite_more", name: "Hake Fish (Large)", price: 4500 },
  { vendorId: "v_bite_more", name: "Dry Fish", price: 3000 },
  { vendorId: "v_bite_more", name: "Turkey (Medium)", price: 5000 },
  { vendorId: "v_bite_more", name: "Turkey (Large)", price: 6000 },
  { vendorId: "v_bite_more", name: "Beef", price: 1200 },
  { vendorId: "v_bite_more", name: "Assorted", price: 1500 },
  { vendorId: "v_bite_more", name: "Ponmo", price: 500 },
  { vendorId: "v_bite_more", name: "Moi Moi", price: 1000 },
  { vendorId: "v_bite_more", name: "1 Portion of Rice", price: 1000 },
  { vendorId: "v_bite_more", name: "Ofada with Sauce", price: 1500 },
  { vendorId: "v_bite_more", name: "Spaghetti", price: 700 },
  { vendorId: "v_bite_more", name: "Rice and Beans Portion", price: 1200 },
  { vendorId: "v_bite_more", name: "Bean Porridge", price: 800 },
  { vendorId: "v_bite_more", name: "Yam Porridge", price: 800 },
  { vendorId: "v_bite_more", name: "Plantain", price: 1000 },
  { vendorId: "v_bite_more", name: "Semo", price: 400 },
  { vendorId: "v_bite_more", name: "Eba", price: 400 },
  { vendorId: "v_bite_more", name: "Iyan", price: 500 },
  { vendorId: "v_bite_more", name: "Swallow Portion", price: 500 },
  { vendorId: "v_bite_more", name: "Takeaway", price: 250 },
  { vendorId: "v_bite_more", name: "Coke Pet", price: 600 },
  { vendorId: "v_bite_more", name: "Coke Bottle", price: 500 },
  { vendorId: "v_bite_more", name: "Hollandia", price: 3500 },
  { vendorId: "v_bite_more", name: "Five Alive", price: 3000 },
  { vendorId: "v_bite_more", name: "Chivita", price: 3000 },
  { vendorId: "v_bite_more", name: "Monster", price: 1700 },
  { vendorId: "v_bite_more", name: "Predator", price: 1000 },
  { vendorId: "v_bite_more", name: "Sardine", price: 1200 },
  { vendorId: "v_bite_more", name: "Loaf", price: 1500 },
  { vendorId: "v_bite_more", name: "Ice Cream (Small)", price: 1000 },
  { vendorId: "v_bite_more", name: "Ice Cream (Medium)", price: 2000 },
  { vendorId: "v_bite_more", name: "Ice Cream (1 Litre)", price: 3000 },
  { vendorId: "v_bite_more", name: "Fura", price: 3500 },
  { vendorId: "v_bite_more", name: "Tito Yogurt", price: 2700 },

  { vendorId: "v_brent", name: "Fried Chicken", price: 3000 },
  { vendorId: "v_brent", name: "Pepper Chicken", price: 3000 },
  { vendorId: "v_brent", name: "Goat Meat", price: 1200 },
  { vendorId: "v_brent", name: "Beef", price: 500 },
  { vendorId: "v_brent", name: "Small Zoza", price: 500 },
  { vendorId: "v_brent", name: "Big Zoza", price: 1800 },
  { vendorId: "v_brent", name: "Dry Fish", price: 1000 },
  { vendorId: "v_brent", name: "Titus Fish", price: 2500 },
  { vendorId: "v_brent", name: "Assorted", price: 500 },
  { vendorId: "v_brent", name: "Hake Fish", price: 3000 },
  { vendorId: "v_brent", name: "Snail (Small)", price: 1000 },
  { vendorId: "v_brent", name: "Snail (Large)", price: 1200 },
  { vendorId: "v_brent", name: "Ponmo", price: 300 },
  { vendorId: "v_brent", name: "Boiled Egg", price: 300 },
  { vendorId: "v_brent", name: "Meat Pie", price: 750 },
  { vendorId: "v_brent", name: "Chicken Pie", price: 800 },
  { vendorId: "v_brent", name: "Fish Pie", price: 750 },
  { vendorId: "v_brent", name: "Doughnut", price: 500 },
  { vendorId: "v_brent", name: "Beef Roll", price: 500 },
  { vendorId: "v_brent", name: "Croissant", price: 700 },
  { vendorId: "v_brent", name: "Brent Roll", price: 650 },
  { vendorId: "v_brent", name: "Cinnamon Roll", price: 500 },
  { vendorId: "v_brent", name: "Ofada with Sauce", price: 1500 },
  { vendorId: "v_brent", name: "White Rice", price: 300 },
  { vendorId: "v_brent", name: "Fried Rice", price: 600 },
  { vendorId: "v_brent", name: "Jollof Rice", price: 600 },
  { vendorId: "v_brent", name: "Pasta", price: 500 },
  { vendorId: "v_brent", name: "Efo", price: 500 },
  { vendorId: "v_brent", name: "Egusi", price: 500 },
  { vendorId: "v_brent", name: "Coke", price: 500 },
  { vendorId: "v_brent", name: "TJ Yogurt (Small)", price: 2500 },
  { vendorId: "v_brent", name: "TJ Yogurt (Large)", price: 3000 },

  { vendorId: "v_chicken_republic", name: "Refuel Meal", price: 2400 },
  { vendorId: "v_chicken_republic", name: "Refuel Max", price: 3300 },
  { vendorId: "v_chicken_republic", name: "Junior Citizens Meal", price: 3900 },
  { vendorId: "v_chicken_republic", name: "Junior Citizens Burger Meal", price: 2500 },
  { vendorId: "v_chicken_republic", name: "Smokey Meal", price: 4000 },
  { vendorId: "v_chicken_republic", name: "Chief Burger Meal", price: 4000 },
  { vendorId: "v_chicken_republic", name: "Double Chief Burger Meal", price: 5200 },
  { vendorId: "v_chicken_republic", name: "Double Cheeseburger Meal", price: 4000 },
  { vendorId: "v_chicken_republic", name: "Double Cheeseburger", price: 7700 },
  { vendorId: "v_chicken_republic", name: "Chicken Pie", price: 1000 },
  { vendorId: "v_chicken_republic", name: "Meat Pie", price: 1000 },
  { vendorId: "v_chicken_republic", name: "Ice Cream Cup (Small)", price: 800 },
  { vendorId: "v_chicken_republic", name: "Ice Cream Cup (Regular)", price: 1300 },
  { vendorId: "v_chicken_republic", name: "Ice Cream Cup (Medium)", price: 1800 },
  { vendorId: "v_chicken_republic", name: "Ice Cream Cup (Large)", price: 2100 },
  { vendorId: "v_chicken_republic", name: "Coleslaw", price: 800 },
  { vendorId: "v_chicken_republic", name: "Dodo Cubes", price: 800 },
  { vendorId: "v_chicken_republic", name: "Moi Moi", price: 1200 },
  { vendorId: "v_chicken_republic", name: "Fried Rice (Regular)", price: 1500 },
  { vendorId: "v_chicken_republic", name: "Fried Rice (Large)", price: 2100 },
  { vendorId: "v_chicken_republic", name: "Fried Rice (Jumbo)", price: 3100 },
  { vendorId: "v_chicken_republic", name: "Jollof Rice (Regular)", price: 1500 },
  { vendorId: "v_chicken_republic", name: "Jollof Rice (Large)", price: 2100 },
  { vendorId: "v_chicken_republic", name: "Jollof Rice (Jumbo)", price: 3100 },
  { vendorId: "v_chicken_republic", name: "Chips (Regular)", price: 2200 },
  { vendorId: "v_chicken_republic", name: "Chips (Large)", price: 2800 },
  { vendorId: "v_chicken_republic", name: "Chips (Jumbo)", price: 4400 },
  { vendorId: "v_chicken_republic", name: "Water", price: 500 },
  { vendorId: "v_chicken_republic", name: "Coke PET Drink", price: 800 },
  { vendorId: "v_chicken_republic", name: "Predator Energy", price: 800 },
  { vendorId: "v_chicken_republic", name: "Monster Energy", price: 1500 },
  { vendorId: "v_chicken_republic", name: "Lancers", price: 800 },
  { vendorId: "v_chicken_republic", name: "5 Alive Pulp", price: 1500 },
  { vendorId: "v_alice_place", name: "Jollof rice", price: 600 },
  { vendorId: "v_alice_place", name: "Fried rice", price: 600 },
  { vendorId: "v_alice_place", name: "Native rice", price: 700 },
  { vendorId: "v_alice_place", name: "White rice", price: 600 },
  { vendorId: "v_alice_place", name: "Ofada rice", price: 700 },
  { vendorId: "v_alice_place", name: "Ofada sauce", price: 600 },
  { vendorId: "v_alice_place", name: "Rice & Beans", price: 700 },
  { vendorId: "v_alice_place", name: "Yam Porridge", price: 700 },
  { vendorId: "v_alice_place", name: "Pasta", price: 600 },
  { vendorId: "v_alice_place", name: "Mashed beans", price: 700 },
  { vendorId: "v_alice_place", name: "Chinese rice", price: 700 },
  { vendorId: "v_alice_place", name: "Coconut rice", price: 800 },
  { vendorId: "v_alice_place", name: "Fried Plantain", price: 1000 },
  { vendorId: "v_alice_place", name: "Efo / Vegetable", price: 600 },
  { vendorId: "v_alice_place", name: "Moin Moin", price: 700 },
  { vendorId: "v_alice_place", name: "Coleslaw", price: 700 },
  { vendorId: "v_alice_place", name: "Beef", price: 1500 },
  { vendorId: "v_alice_place", name: "Assorted meat", price: 1500 },
  { vendorId: "v_alice_place", name: "Boiled egg", price: 400 },
  { vendorId: "v_alice_place", name: "Hake fish", price: 1500 },
  { vendorId: "v_alice_place", name: "Titus fish (Small)", price: 1500 },
  { vendorId: "v_alice_place", name: "Titus fish (Big)", price: 2000 },
  { vendorId: "v_alice_place", name: "Asun", price: 2500 },
  { vendorId: "v_alice_place", name: "Goat meat", price: 2500 },
  { vendorId: "v_alice_place", name: "Chicken (Small)", price: 4000 },
  { vendorId: "v_alice_place", name: "Chicken (Big)", price: 5000 },
  { vendorId: "v_alice_place", name: "Turkey (Small)", price: 5000 },
  { vendorId: "v_alice_place", name: "Turkey (Big)", price: 6000 },
  { vendorId: "v_alice_place", name: "Bokoto / Pepper soup", price: 2000 },
  { vendorId: "v_alice_place", name: "Catfish / Pepper soup", price: 2000 },
  { vendorId: "v_alice_place", name: "Tilapia fish", price: 0 },
  { vendorId: "v_alice_place", name: "Croaker fish", price: 1500 },
  { vendorId: "v_alice_place", name: "Snail", price: 6000 },
  { vendorId: "v_alice_place", name: "Dry fish", price: 0 },
  { vendorId: "v_alice_place", name: "Meat Pie", price: 1000 },
  { vendorId: "v_alice_place", name: "Chicken pie", price: 1000 },
  { vendorId: "v_alice_place", name: "Sausage roll", price: 600 },
  { vendorId: "v_alice_place", name: "Alice roll", price: 600 },
  { vendorId: "v_alice_place", name: "Scotch egg", price: 700 },
  { vendorId: "v_alice_place", name: "Burger", price: 2500 },
  { vendorId: "v_alice_place", name: "Chicken & Chips", price: 2500 },
  { vendorId: "v_alice_place", name: "Cake", price: 1000 },
  { vendorId: "v_alice_place", name: "Donuts", price: 500 },
  { vendorId: "v_alice_place", name: "Shawarma", price: 3000 },
  { vendorId: "v_alice_place", name: "Chin chin", price: 1000 },
  { vendorId: "v_alice_place", name: "Fruit salad", price: 1200 },
  { vendorId: "v_alice_place", name: "Banana smoothie", price: 1500 },
  { vendorId: "v_alice_place", name: "Fruit smoothie", price: 1500 },
  { vendorId: "v_alice_place", name: "Tigernut Milk", price: 2000 },
  { vendorId: "v_alice_place", name: "Grapes", price: 7000 },
  { vendorId: "v_alice_place", name: "Apples", price: 1000 },
  { vendorId: "v_alice_place", name: "Parfait", price: 2300 },
  { vendorId: "v_alice_place", name: "Ice cream (Small)", price: 1050 },
  { vendorId: "v_alice_place", name: "Ice cream (Medium)", price: 1800 },
  { vendorId: "v_alice_place", name: "Ice cream (Big)", price: 2500 },
  { vendorId: "v_alice_place", name: "Chocolate sweet", price: 100 },
  { vendorId: "v_alice_place", name: "Semo", price: 500 },
  { vendorId: "v_alice_place", name: "Eba", price: 500 },
  { vendorId: "v_alice_place", name: "Poundo", price: 700 },
  { vendorId: "v_alice_place", name: "Fufu", price: 500 },
  { vendorId: "v_alice_place", name: "Amala", price: 600 },
  { vendorId: "v_alice_place", name: "Egusi", price: 600 },
  { vendorId: "v_alice_place", name: "Okro / Ogbono", price: 800 },
  { vendorId: "v_alice_place", name: "Egg sauce", price: 800 },
  { vendorId: "v_alice_place", name: "Yam", price: 600 },
  { vendorId: "v_alice_place", name: "Alice Bread", price: 0 },
  { vendorId: "v_alice_place", name: "Akara", price: 0 },
  { vendorId: "v_alice_place", name: "Milk", price: 0 },
  { vendorId: "v_alice_place", name: "Breakfast items", price: 0 },
  { vendorId: "v_alice_place", name: "Teas and custard", price: 0 },
  { vendorId: "v_alice_place", name: "Take away", price: 400 },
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

export const PRODUCT_SEED: [string, string, number, number, string, string][] = [
  ["43\" Smart TV", "Smart TVs", 215000, 8, "📺", "Full HD smart television with built-in streaming apps."],
  ["55\" Smart TV", "Smart TVs", 380000, 4, "📺", "4K UHD smart television with HDR and voice control."],
  ["Double-door Fridge", "Fridges & Freezers", 420000, 3, "🧊", "Energy-efficient double-door refrigerator, 350L."],
  ["Chest Freezer (250L)", "Fridges & Freezers", 260000, 5, "❄️", "Fast-freeze chest freezer with lock and basket."],
  ["Washing Machine 7kg", "Washing Machines", 310000, 2, "🧺", "Front-load washer with 12 wash programmes."],
  ["1.5HP Split AC", "Air Conditioners", 395000, 6, "🌬️", "Inverter split air conditioner with copper coils."],
  ["Blender (1.5L)", "Others", 28000, 12, "🥤", "Strong 1.5L blender with grinding mill."],
  ["Standing Fan 18\"", "Others", 42000, 9, "🌀", "Tall standing fan with adjustable speed."],
];

export const RIDER_SEED: [string, string, string, string][] = [
  ["Tunde A.", "0801 000 0001", "Car", "available"],
  ["Sola B.", "0801 000 0002", "Motorbike", "available"],
  ["Kayode O.", "0801 000 0003", "Motorbike", "offline"],
  ["Amaka N.", "0801 000 0004", "Tricycle", "busy"],
];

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
  PRODUCT_SEED.forEach(([name, category, price, stock, emoji, description], index) => {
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
  for (const [name, phone, vehicle, status] of RIDER_SEED) {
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

async function addAdditionalFoodVendors(db: Firestore, fromVersion = 0) {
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

  const existingMenusByVendor = new Map<string, Map<string, QueryDocumentSnapshot>>();
  const sortByVendor = new Map<string, number>();
  for (const doc of menusSnap.docs) {
    const vendorId = String(doc.get("vendorId") ?? "");
    const byName = existingMenusByVendor.get(vendorId) ?? new Map<string, QueryDocumentSnapshot>();
    byName.set(normalizeVendorName(String(doc.get("name") ?? "")), doc);
    existingMenusByVendor.set(vendorId, byName);
    sortByVendor.set(vendorId, Math.max(sortByVendor.get(vendorId) ?? 0, Number(doc.get("sort") ?? 0)));
  }

  ADDITIONAL_FOOD_MENU.forEach((item) => {
    const vendorId = vendorIds.get(item.vendorId)!;
    const byName = existingMenusByVendor.get(vendorId) ?? new Map<string, QueryDocumentSnapshot>();
    const existing = byName.get(normalizeVendorName(item.name));
    if (existing) {
      operations.push((batch) =>
        batch.set(existing.ref, { name: item.name, price: item.price, vendorId }, { merge: true }),
      );
      return;
    }
    const sort = (sortByVendor.get(vendorId) ?? 0) + 1;
    sortByVendor.set(vendorId, sort);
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
    .set({ foodVendorCatalogVersion: 6 }, { merge: true });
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
    const total = order.subtotal;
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
      total,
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
    const obsoleteSettings = [
      "baseFee",
      "serviceFeePct",
      "parcelSmall",
      "parcelMedium",
      "parcelLarge",
      "applianceDelivery",
      "pickupHandling",
      "phone",
    ];
    const fieldsToRemove = obsoleteSettings.filter((key) => settingsSnap.get(key) !== undefined);
    if (fieldsToRemove.length) {
      await settingsRef.update(
        Object.fromEntries(fieldsToRemove.map((key) => [key, FieldValue.delete()])),
      );
    }

    const catalogVersion = Number(settingsSnap.get("foodVendorCatalogVersion") ?? 0);
    if (catalogVersion < 2) await syncFoodVendorCatalog(db, settingsSnap.data() ?? {});
    if (catalogVersion < 6) await addAdditionalFoodVendors(db, catalogVersion);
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

/** Clears every order so the dashboard starts from zero. Keeps the catalogue,
 *  riders and settings. Sample orders are never restored. */
export async function clearAllOrders() {
  const db = getFirestoreDb();
  const orders = await db.collection(COLLECTIONS.orders).get();
  const batch = db.batch();
  for (const doc of orders.docs) batch.delete(doc.ref);
  await batch.commit();
}
