"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { useCart } from "./CartProvider";

const tabs: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/parcel", label: "Pick up and delivery", icon: "box" },
  { href: "/appliances", label: "Appliance", icon: "tv" },
  { href: "/cart", label: "Cart", icon: "cart" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  const active = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className="bottom-nav" aria-label="Customer navigation">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`bottom-nav-item ${active(tab.href) ? "is-active" : ""}`}
        >
          <span className="bottom-nav-icon">
            <Icon name={tab.icon} size={22} />
            {tab.href === "/cart" && count > 0 ? <span className="nav-dot">{count}</span> : null}
          </span>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
