import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { Vendor } from "@/lib/types";

export function VendorCard({ vendor }: { vendor: Vendor }) {
  const inner = (
    <>
      <span className="vendor-emoji" aria-hidden="true">
        {vendor.image ? (
          <img src={vendor.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        ) : (
          vendor.emoji
        )}
      </span>
      <span className="vendor-info">
        <span className="vendor-name">{vendor.name}</span>
        <span className="vendor-meta">
          {vendor.cuisine}
          <span className="dot" />
          <Icon name="star" size={12} filled className="star" />
          {vendor.rating.toFixed(1)}
          <span className="dot" />
          {vendor.eta} min
        </span>
      </span>
      <span className={`pill ${vendor.isOpen ? "pill-open" : "pill-closed"}`}>
        {vendor.isOpen ? "Open" : "Unavailable"}
      </span>
      {vendor.isOpen ? <Icon name="chevron-right" size={18} className="chev" /> : null}
    </>
  );

  if (!vendor.isOpen) {
    return <div className="vendor-card is-closed">{inner}</div>;
  }

  return (
    <Link href={`/food/${vendor.id}`} className="vendor-card">
      {inner}
    </Link>
  );
}
