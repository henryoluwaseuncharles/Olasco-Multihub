import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { listOrders, listRiders } from "@/lib/data";
import { naira, timeAgo } from "@/lib/format";
import { isFinal, TYPE_LABEL, type OrderType } from "@/lib/types";

export const metadata = { title: "Dashboard · Olasco Admin" };

export default async function AdminDashboardPage() {
  const [orders, riders] = await Promise.all([listOrders(), listRiders()]);

  const counts: Record<OrderType, number> = { food: 0, parcel: 0, appliance: 0 };
  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    counts[order.type] = (counts[order.type] ?? 0) + 1;
  }

  const today = new Date().toDateString();
  const todayCount = orders.filter(
    (order) => new Date(order.createdAt).toDateString() === today,
  ).length;
  const active = orders.filter((order) => !isFinal(order.status)).length;
  const awaiting = orders.filter((order) => order.status === "New");
  const revenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);
  const availableRiders = riders.filter((rider) => rider.status === "available").length;
  const recent = [...orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  const maxCount = Math.max(1, counts.food, counts.parcel, counts.appliance);

  const stats: { label: string; value: string; icon: IconName; note: string; tone: string }[] = [
    { label: "Orders today", value: String(todayCount), icon: "receipt", note: "Since midnight", tone: "tone-brand" },
    { label: "Active orders", value: String(active), icon: "truck", note: "Being fulfilled", tone: "tone-blue" },
    { label: "Awaiting action", value: String(awaiting.length), icon: "alert", note: "New, unconfirmed", tone: "tone-red" },
    { label: "Total revenue", value: naira(revenue), icon: "wallet", note: "Excluding cancelled", tone: "tone-green" },
    {
      label: "Riders available",
      value: `${availableRiders}/${riders.length}`,
      icon: "users",
      note: "Ready for jobs",
      tone: "tone-dark",
    },
  ];

  const serviceRows: { type: OrderType; label: string; color: string }[] = [
    { type: "food", label: "Food Delivery", color: "var(--tone-food)" },
    { type: "parcel", label: "Pick up and delivery", color: "var(--tone-parcel)" },
    { type: "appliance", label: "Appliance", color: "var(--tone-appliance)" },
  ];

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Live overview of Olasco Multi Hub.</p>
        </div>
        <div className="head-actions">
          <Link href="/admin/orders?status=New" className="btn btn-primary btn-sm">
            <Icon name="alert" size={15} /> Needs attention ({awaiting.length})
          </Link>
        </div>
      </header>

      <div className="admin-stats">
        {stats.map((stat) => (
          <div key={stat.label} className={`admin-stat ${stat.tone}`}>
            <span className="admin-stat-icon">
              <Icon name={stat.icon} size={19} />
            </span>
            <b>{stat.value}</b>
            <span className="admin-stat-label">{stat.label}</span>
            <small>{stat.note}</small>
          </div>
        ))}
      </div>

      <div className="admin-grid-2">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Orders by service</h2>
              <p>All non-cancelled orders</p>
            </div>
          </div>
          <div className="service-bars">
            {serviceRows.map((row) => (
              <div className="service-bar" key={row.type}>
                <span className="service-bar-label">{row.label}</span>
                <div className="service-bar-track">
                  <i
                    style={{
                      width: `${Math.max(4, (counts[row.type] / maxCount) * 100)}%`,
                      background: row.color,
                    }}
                  />
                </div>
                <b>{counts[row.type]}</b>
              </div>
            ))}
          </div>
          <div className="service-totals">
            <span>
              Total orders <b>{counts.food + counts.parcel + counts.appliance}</b>
            </span>
            <span>
              Revenue <b>{naira(revenue)}</b>
            </span>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Needs attention</h2>
              <p>New orders waiting for the office</p>
            </div>
            <Link href="/admin/orders?status=New" className="card-link">
              View all
            </Link>
          </div>

          {awaiting.length === 0 ? (
            <div className="attention-empty">
              <span>🎉</span>
              <b>All caught up</b>
              <p>Every new order has been picked up.</p>
            </div>
          ) : (
            <ul className="attention-list">
              {awaiting.slice(0, 5).map((order) => (
                <li key={order.id}>
                  <span className={`attention-icon ${order.type}`}>
                    {order.type === "food" ? "🍽️" : order.type === "parcel" ? "📦" : "📺"}
                  </span>
                  <div className="attention-copy">
                    <b>
                      {order.orderNo} · {TYPE_LABEL[order.type]}
                    </b>
                    <span>
                      {order.customerName} · {timeAgo(order.createdAt)} · {naira(order.total)}
                    </span>
                  </div>
                  <Link href={`/admin/orders/${order.orderNo}`} className="btn btn-sm btn-primary">
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Recent orders</h2>
            <p>The latest activity across all services</p>
          </div>
          <Link href="/admin/orders" className="card-link">
            All orders <Icon name="chevron-right" size={15} />
          </Link>
        </div>
        <OrdersTable orders={recent} empty="No orders yet — place one from the customer app." />
      </section>
    </div>
  );
}
