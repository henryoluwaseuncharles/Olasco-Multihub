"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { FLOWS, TYPE_LABEL } from "@/lib/types";

const statuses = ["all", ...Array.from(new Set(Object.values(FLOWS).flat())), "Cancelled"];

export function OrderFilters({
  initial,
}: {
  initial: { type: string; status: string; q: string };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);

  useEffect(() => setQ(initial.q), [initial.q]);

  const apply = (next: { type?: string; status?: string; q?: string }) => {
    const search = new URLSearchParams(params.toString());
    const values = { type: initial.type, status: initial.status, q: initial.q, ...next };
    if (values.type && values.type !== "all") search.set("type", values.type);
    else search.delete("type");
    if (values.status && values.status !== "all") search.set("status", values.status);
    else search.delete("status");
    if (values.q) search.set("q", values.q);
    else search.delete("q");
    router.push(`/admin/orders${search.toString() ? `?${search.toString()}` : ""}`);
  };

  const hasFilters = initial.type !== "all" || initial.status !== "all" || Boolean(initial.q);

  return (
    <div className="admin-filters">
      <div className="filter-tabs">
        {["all", "food", "parcel", "appliance"].map((type) => (
          <button
            key={type}
            type="button"
            className={initial.type === type ? "is-on" : ""}
            onClick={() => apply({ type })}
          >
            {type === "all" ? "All services" : TYPE_LABEL[type as keyof typeof TYPE_LABEL]}
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <label className="select-wrap">
          <span className="sr-only">Filter by status</span>
          <select
            className="input input-compact"
            value={initial.status}
            onChange={(event) => apply({ status: event.target.value })}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "all" ? "All statuses" : status}
              </option>
            ))}
          </select>
        </label>

        <div className="search-box search-box-compact">
          <Icon name="search" size={16} />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                apply({ q });
              }
            }}
            placeholder="Order no, name or phone"
            aria-label="Search orders"
          />
          {q ? (
            <button type="button" onClick={() => { setQ(""); apply({ q: "" }); }} aria-label="Clear search">
              <Icon name="close" size={14} />
            </button>
          ) : null}
        </div>

        {hasFilters ? (
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => router.push("/admin/orders")}>
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}
