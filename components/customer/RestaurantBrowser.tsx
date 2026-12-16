"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { VendorCard } from "./VendorCard";
import type { Vendor } from "@/lib/types";

export function RestaurantBrowser({ vendors }: { vendors: Vendor[] }) {
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("All");

  const cuisines = useMemo(
    () => ["All", ...Array.from(new Set(vendors.map((vendor) => vendor.cuisine)))],
    [vendors],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter((vendor) => {
      const matchesCuisine = cuisine === "All" || vendor.cuisine === cuisine;
      const matchesQuery =
        !q ||
        vendor.name.toLowerCase().includes(q) ||
        vendor.cuisine.toLowerCase().includes(q);
      return matchesCuisine && matchesQuery;
    });
  }, [cuisine, query, vendors]);

  const openCount = filtered.filter((vendor) => vendor.isOpen).length;

  return (
    <>
      <div className="search-box" id="vendor-search">
        <Icon name="search" size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search restaurants or cuisine"
          aria-label="Search restaurants"
        />
        {query ? (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
            <Icon name="close" size={16} />
          </button>
        ) : null}
      </div>

      <div className="chip-row">
        {cuisines.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${cuisine === item ? "is-on" : ""}`}
            onClick={() => setCuisine(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="result-line">
        <span>
          {openCount} open {openCount === 1 ? "restaurant" : "restaurants"}
        </span>
        <span>{filtered.length} total</span>
      </div>

      <div className="vendor-list">
        {filtered.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-emoji">🍽️</span>
          <b>No restaurants match that search</b>
          <p>Try another cuisine or clear the search.</p>
        </div>
      ) : null}
    </>
  );
}
