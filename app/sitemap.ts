import type { MetadataRoute } from "next";
import { listProducts, listVendors } from "@/lib/data";

const BASE = "https://olascomultihub.vercel.app";

// Cache the sitemap so crawlers do not hit the function (and Firestore) on
// every request. Admin updates revalidate it via revalidatePath().
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vendors, products] = await Promise.all([listVendors(), listProducts()]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/food`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/parcel`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/appliances`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/refund-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const vendorRoutes: MetadataRoute.Sitemap = vendors.map((v) => ({
    url: `${BASE}/food/${v.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${BASE}/appliances/${p.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...vendorRoutes, ...productRoutes];
}
