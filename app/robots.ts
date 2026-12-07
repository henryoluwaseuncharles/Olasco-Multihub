import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] }],
    sitemap: "https://olascomultihub.vercel.app/sitemap.xml",
    host: "https://olascomultihub.vercel.app",
  };
}
