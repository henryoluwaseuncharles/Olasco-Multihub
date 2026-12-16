"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { PickupForm } from "./PickupForm";
import { naira } from "@/lib/format";
import type { Product, PublicSettings } from "@/lib/types";

export function ApplianceShop({
  products,
  settings,
}: {
  products: Product[];
  settings: PublicSettings;
}) {
  const [mode, setMode] = useState<"buy" | "pickup">("buy");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.category)))],
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery = !q || product.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [category, products, query]);

  return (
    <>
      <div className="segmented">
        <button type="button" className={mode === "buy" ? "is-on" : ""} onClick={() => setMode("buy")}>
          Buy from Olasco
        </button>
        <button type="button" className={mode === "pickup" ? "is-on" : ""} onClick={() => setMode("pickup")}>
          Pick up for me
        </button>
      </div>

      <div className="page-pad page-pad-flush">
        {mode === "buy" ? (
          <>
            <div className="search-box" id="appliance-search">
              <Icon name="search" size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search appliances" aria-label="Search appliances" />
            </div>

            <div className="chip-row">
              {categories.map((item) => (
                <button key={item} type="button" className={`chip ${category === item ? "is-on" : ""}`} onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>

            <div className="product-grid">
              {filtered.map((product) => (
                <Link href={`/appliances/${product.id}`} key={product.id} className="product-card">
                  <span className="product-emoji">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      product.emoji
                    )}
                  </span>
                  <span className="product-category">{product.category}</span>
                  <b>{product.name}</b>
                  <span className={`product-stock ${product.stock < 1 ? "is-out" : product.stock <= 2 ? "is-low" : ""}`}>
                    {product.stock < 1 ? "Out of stock" : product.stock <= 2 ? `Only ${product.stock} left` : "In stock"}
                  </span>
                  <span className="product-price">{naira(product.price)}</span>
                </Link>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <span className="empty-emoji">📦</span>
                <b>No appliances found</b>
                <p>Try a different category or search term.</p>
              </div>
            ) : null}

            <div className="delivery-note">
              <Icon name="truck" size={18} />
              <p>
                Delivery arrangements will be confirmed with you on WhatsApp.
              </p>
            </div>
          </>
        ) : (
          <PickupForm settings={settings} />
        )}
      </div>
    </>
  );
}
