"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { VendorCard } from "./VendorCard";
import type { Vendor } from "@/lib/types";

export function HomeVendorSearch({ vendors }: { vendors: Vendor[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return vendors;
    return vendors.filter(
      (vendor) =>
        vendor.name.toLowerCase().includes(q) || vendor.cuisine.toLowerCase().includes(q),
    );
  }, [query, vendors]);

  return (
    <>
      <div className="search-box" id="home-vendor-search">
        <Icon name="search" size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search restaurants or cuisine"
          aria-label="Search vendors"
        />
        {query ? (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
            <Icon name="close" size={16} />
          </button>
        ) : null}
      </div>

      <div className="vendor-list">
        {filtered.length === 0 ? <p className="empty-note">No vendor found for "{query}".</p> : null}
        {filtered.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </>
  );
}
