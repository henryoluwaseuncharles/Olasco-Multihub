import type { Metadata, Viewport } from "next";
import { FirebaseAnalytics } from "@/components/FirebaseAnalytics";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://olascomultihub.vercel.app"),
  title: {
    default: "Olasco Multi Hub - More Than Just a Delivery Service!",
    template: "%s | Olasco Multi Hub",
  },
  description:
    "Order food, send parcels and buy or collect home appliances in Ogbomoso. Fast, safe and reliable delivery by Olasco riders.",
  applicationName: "Olasco Multi Hub",
  openGraph: {
    title: "Olasco Multi Hub",
    description:
      "Order food, send parcels and buy or collect home appliances in Ogbomoso.",
    url: "https://olascomultihub.vercel.app",
    siteName: "Olasco Multi Hub",
    locale: "en_NG",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    apple: [{ url: "/icon-192", sizes: "192x192", type: "image/png" }],
  },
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
