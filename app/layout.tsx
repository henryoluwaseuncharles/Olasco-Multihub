import type { Metadata, Viewport } from "next";
import { FirebaseAnalytics } from "@/components/FirebaseAnalytics";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://olascomultihub.vercel.app"),
  title: "Olasco Multi Hub — More Than Just a Delivery Service!",
  description:
    "Order food, send parcels and buy or collect home appliances in Ogbomoso. Fast, safe and reliable delivery by Olasco riders.",
  applicationName: "Olasco Multi Hub",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Olasco Multi Hub",
    description:
      "Order food, send parcels and buy or collect home appliances in Ogbomoso.",
    url: "https://olascomultihub.vercel.app",
    siteName: "Olasco Multi Hub",
    locale: "en_NG",
    type: "website",
  },
  icons: {
    apple: [{ url: "/icon-192", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#127a3c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <FirebaseAnalytics />
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
