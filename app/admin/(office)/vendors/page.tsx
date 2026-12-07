import Link from "next/link";
import { ActionButton } from "@/components/admin/ActionButton";
import { VendorFormButton } from "@/components/admin/EntityForms";
import { deleteVendor, toggleVendor } from "@/app/actions/admin";
import { listMenu, listVendors } from "@/lib/data";

export const metadata = { title: "Vendors & Menus · Olasco Admin" };

export default async function AdminVendorsPage() {
  const vendors = await listVendors();
  const menuLists = await Promise.all(vendors.map((vendor) => listMenu(vendor.id)));
  const menuCount = new Map(vendors.map((vendor, index) => [vendor.id, menuLists[index]]));
  const totalItems = Array.from(menuCount.values()).reduce((sum, items) => sum + items.length, 0);
  const open = vendors.filter((vendor) => vendor.isOpen).length;

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Vendors &amp; Menus</h1>
          <p>Restaurants customers can order from.</p>
        </div>
        <div className="head-actions">
          <VendorFormButton />
        </div>
      </header>

      <div className="mini-stats">
        <div>
          <b>{vendors.length}</b>
          <span>Vendors</span>
        </div>
        <div>
          <b>{open}</b>
          <span>Switched on</span>
        </div>
        <div>
          <b>{totalItems}</b>
          <span>Menu items</span>
        </div>
      </div>

      <section className="admin-card admin-card-flush">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Cuisine</th>
                <th>Delivery</th>
                <th>Menu items</th>
                <th>Status</th>
                <th className="th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => {
                const items = menuCount.get(vendor.id) ?? [];
                const soldOut = items.filter((item) => !item.isAvailable).length;
                return (
                  <tr key={vendor.id}>
                    <td>
                      <div className="vendor-cell">
                        <div className="vendor-cell-thumb">
                          {vendor.image ? (
                            <img src={vendor.image} alt="" className="vendor-cell-image" />
                          ) : (
                            <div className="vendor-cell-emoji">{vendor.emoji}</div>
                          )}
                        </div>
                        <div>
                          <b>{vendor.name}</b>
                          <span>⭐ {vendor.rating.toFixed(1)}</span>
                          <small className={vendor.image ? "image-state has-image" : "image-state"}>
                            {vendor.image ? "Photo added" : "No photo"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{vendor.cuisine}</td>
                    <td>{vendor.eta} min</td>
                    <td>
                      <b>{items.length}</b>
                      {soldOut > 0 ? <span className="cell-sub">{soldOut} sold out</span> : null}
                    </td>
                    <td>
                      <ActionButton
                        action={toggleVendor.bind(null, vendor.id, vendor.isOpen === 1 ? 0 : 1)}
                        className={`vendor-switch ${vendor.isOpen ? "is-on" : "is-off"}`}
                        title={vendor.isOpen ? `Turn ${vendor.name} off` : `Turn ${vendor.name} on`}
                      >
                        <span className="vendor-switch-track">
                          <span className="vendor-switch-knob" />
                        </span>
                        <span className="vendor-switch-label">{vendor.isOpen ? "ON" : "OFF"}</span>
                      </ActionButton>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link href={`/admin/vendors/${vendor.id}`} className="btn btn-sm btn-ghost">
                          Menu
                        </Link>
                        <VendorFormButton vendor={vendor} />
                        <ActionButton
                          action={deleteVendor.bind(null, vendor.id)}
                          confirm={`Delete ${vendor.name} and its whole menu?`}
                          className="icon-btn danger"
                          title="Delete vendor"
                        >
                          🗑
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="admin-footnote">
        Tip: switch a restaurant OFF to hide it from the customer app immediately. Switch it back ON
        when it is available again.
      </p>
    </div>
  );
}
