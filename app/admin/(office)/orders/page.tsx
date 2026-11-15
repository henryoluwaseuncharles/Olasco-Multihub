import { OrderFilters } from "@/components/admin/OrderFilters";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { listOrders } from "@/lib/data";

export const metadata = { title: "Orders · Olasco Admin" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const type = params.type ?? "all";
  const status = params.status ?? "all";
  const q = params.q ?? "";
  const orders = await listOrders({ type, status, q });

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Orders</h1>
          <p>
            {orders.length} {orders.length === 1 ? "order" : "orders"} in this view. New orders appear first.
          </p>
        </div>
      </header>

      <OrderFilters initial={{ type, status, q }} />
      <section className="admin-card admin-card-flush">
        <OrdersTable orders={orders} empty="No orders match these filters." />
      </section>
    </div>
  );
}
