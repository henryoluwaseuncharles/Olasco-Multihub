import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/ActionButton";
import { MenuItemFormButton } from "@/components/admin/EntityForms";
import {
  deleteMenuItem,
  toggleMenuItem,
  toggleVendor,
} from "@/app/actions/admin";
import { getVendor, listMenu } from "@/lib/data";
import { naira } from "@/lib/format";

export default async function AdminVendorMenuPage({
  params,
}: {
  params: Promise<{ vendorId: string }>;
}) {
  const { vendorId } = await params;
  const vendor = await getVendor(vendorId);
  if (!vendor) notFound();
  const items = await listMenu(vendor.id);
  const soldOut = items.filter((item) => !item.isAvailable).length;

  return (
    <div className="admin-page">
      <div className="detail-head">
        <Link href="/admin/vendors" className="back-link">
          ← Vendors &amp; Menus
        </Link>
        <div className="detail-title-row">
          <div>
            <h1>
              {vendor.emoji} {vendor.name}
            </h1>
            <p>
              {vendor.cuisine} · ⭐ {vendor.rating.toFixed(1)} · {vendor.eta} min
            </p>
          </div>
          <div className="head-actions">
            <ActionButton
              action={toggleVendor.bind(null, vendor.id, vendor.isOpen === 1 ? 0 : 1)}
              className={`status-toggle ${vendor.isOpen ? "is-open" : "is-closed"}`}
            >
              {vendor.isOpen ? "Open" : "Closed"}
            </ActionButton>
          </div>
        </div>
      </div>

      <div className="mini-stats">
        <div>
          <b>{items.length}</b>
          <span>Menu items</span>
        </div>
        <div>
          <b>{items.length - soldOut}</b>
          <span>Available</span>
        </div>
        <div>
          <b>{soldOut}</b>
          <span>Sold out</span>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Menu</h2>
            <p>Toggle sold-out items and update prices any time</p>
          </div>
          <MenuItemFormButton vendorId={vendor.id} />
        </div>

        {items.length === 0 ? (
          <div className="admin-empty">
            <span>🍽️</span>
            <p>No menu items yet. Add the first dish.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th className="th-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className={!item.isAvailable ? "row-dim" : ""}>
                    <td>
                      <b className="cell-strong">{item.name}</b>
                    </td>
                    <td className="cell-muted">{item.description ?? "—"}</td>
                    <td className="cell-money">{naira(item.price)}</td>
                    <td>
                      <ActionButton
                        action={toggleMenuItem.bind(
                          null,
                          item.id,
                          item.isAvailable === 1 ? 0 : 1,
                        )}
                        className={`status-toggle ${item.isAvailable ? "is-open" : "is-closed"}`}
                      >
                        {item.isAvailable ? "Available" : "Sold out"}
                      </ActionButton>
                    </td>
                    <td>
                      <div className="row-actions">
                        <MenuItemFormButton vendorId={vendor.id} item={item} />
                        <ActionButton
                          action={deleteMenuItem.bind(null, item.id)}
                          confirm={`Remove ${item.name} from the menu?`}
                          className="icon-btn danger"
                          title="Delete item"
                        >
                          🗑
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="admin-footnote">
        Sold-out items stay visible to customers but cannot be added to a cart.
      </p>
    </div>
  );
}
