import type { Metadata, Viewport } from "next";
import { FirebaseAnalytics } from "@/components/FirebaseAnalytics";
import { RefreshOnFocus } from "@/components/RefreshOnFocus";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Olasco Multi Hub — More Than Just a Delivery Service!",
  description:
    "Order food, send parcels and buy or collect home appliances in Ogbomoso. Fast, safe and reliable delivery by Olasco riders.",
  applicationName: "Olasco Multi Hub",
  icons: {
    apple: [{ url: "/icon-192", sizes: "192x192", type: "image/png" }],
  },
};

// Every page reads live Firestore data, so render on demand instead of at build time.
export const dynamic = "force-dynamic";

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
        <RefreshOnFocus />
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
