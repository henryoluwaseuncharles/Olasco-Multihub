import {
  ADDITIONAL_FOOD_MENU,
  ADDITIONAL_FOOD_VENDORS,
  FOOD_MENU,
  FOOD_VENDORS,
  PRODUCT_SEED,
  RIDER_SEED,
} from "./seed";
import type { MenuItem, Product, Rider, Settings, Vendor } from "./types";

/** Used only when Firestore rejects reads (e.g. the free daily quota is spent).
 *  Keeps the customer app usable until the quota resets. */
export const FALLBACK_SETTINGS: Settings = {
  whatsapp: "08071472771",
  businessAddress: "Ogbomoso, Oyo State",
  adminPin: "1234",
};

export const FALLBACK_VENDORS: Vendor[] = [...FOOD_VENDORS, ...ADDITIONAL_FOOD_VENDORS].map(
  (vendor, index) => ({
    id: vendor.id,
    name: vendor.name,
    cuisine: vendor.cuisine,
    eta: "25-35",
    rating: 4.5,
    emoji: vendor.emoji,
    image: null,
    isOpen: 1,
    sort: index,
  }),
);

const menuSortByVendor = new Map<string, number>();
export const FALLBACK_MENU: MenuItem[] = [...FOOD_MENU, ...ADDITIONAL_FOOD_MENU].map((item) => {
  const sort = menuSortByVendor.get(item.vendorId) ?? 0;
  menuSortByVendor.set(item.vendorId, sort + 1);
  return {
    id: `${item.vendorId}_menu_${sort}`,
    vendorId: item.vendorId,
    name: item.name,
    description: null,
    price: item.price,
    isAvailable: 1,
    sort,
  };
});

export const FALLBACK_PRODUCTS: Product[] = PRODUCT_SEED.map(
  ([name, category, price, stock, emoji, description], index) => ({
    id: `p_fallback_${index}`,
    name,
    category,
    price,
    stock,
    emoji,
    image: null,
    description,
    sort: index,
  }),
);

export const FALLBACK_RIDERS: Rider[] = RIDER_SEED.map(
  ([name, phone, vehicle, status], index) => ({
    id: `r_fallback_${index}`,
    name,
    phone,
    vehicle,
    status: status as Rider["status"],
    createdAt: index,
  }),
);
