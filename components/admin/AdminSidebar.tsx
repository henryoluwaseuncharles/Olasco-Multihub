"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { adminSignOutAction } from "@/app/actions/auth";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Dashboard", icon: "grid" },
  { href: "/admin/orders", label: "Orders", icon: "receipt" },
  { href: "/admin/vendors", label: "Vendors & Menus", icon: "utensils" },
  { href: "/admin/products", label: "Appliance Catalog", icon: "tv" },
  { href: "/admin/riders", label: "Riders", icon: "truck" },
  { href: "/admin/customers", label: "Customers", icon: "users" },
  { href: "/admin/payments", label: "Payments", icon: "wallet" },
  { href: "/admin/settings", label: "Pricing & Settings", icon: "settings" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        OLASCO <span>ADMIN</span>
        <small>Multi Hub office</small>
      </div>

      <nav className="admin-nav" aria-label="Admin navigation">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`admin-nav-item ${isActive(item.href) ? "is-active" : ""}`}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="admin-sidebar-foot">
        <Link href="/" className="admin-foot-link">
          <Icon name="bag" size={17} /> View customer app
        </Link>
        <form action={adminSignOutAction}>
          <button className="admin-foot-link" type="submit">
            <Icon name="logout" size={17} /> Sign out
          </button>
        </form>
        <p>Ogbomoso, Oyo State</p>
      </div>
    </aside>
  );
}
