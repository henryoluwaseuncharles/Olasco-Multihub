import Link from "next/link";
import { dayLabel, naira, orderDayKey, shortDate } from "@/lib/format";
import { TYPE_ICON, TYPE_LABEL, statusTone, type OrderRow } from "@/lib/types";

export function OrdersTable({
  orders,
  empty = "No orders match this view yet.",
}: {
  orders: OrderRow[];
  empty?: string;
}) {
  if (orders.length === 0) {
    return (
      <div className="admin-empty">
        <span>🧾</span>
        <p>{empty}</p>
      </div>
    );
  }

  const groupedOrders = new Map<string, OrderRow[]>();
  for (const order of orders) {
    const key = orderDayKey(order.createdAt);
    const group = groupedOrders.get(key) ?? [];
    group.push(order);
    groupedOrders.set(key, group);
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Service</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Status</th>
            <th>Rider</th>
            <th>Placed</th>
          </tr>
        </thead>
        {Array.from(groupedOrders, ([date, dayOrders]) => (
          <tbody key={date}>
            <tr className="order-date-row">
              <td colSpan={7}>{dayLabel(dayOrders[0].createdAt)}</td>
            </tr>
            {dayOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/admin/orders/${order.orderNo}`} className="table-link">
                    {order.orderNo}
                  </Link>
                </td>
                <td>
                  <span className={`service-tag ${order.type}`}>
                    <span aria-hidden="true">{TYPE_ICON[order.type]}</span>
                    {TYPE_LABEL[order.type]}
                  </span>
                </td>
                <td>
                  <b className="cell-strong">{order.customerName}</b>
                  <span className="cell-sub">{order.customerPhone}</span>
                </td>
                <td className="cell-money">{naira(order.total)}</td>
                <td>
                  <span className={`status-pill is-${statusTone(order.status)}`}>{order.status}</span>
                </td>
                <td>{order.riderName ?? <span className="cell-muted">Unassigned</span>}</td>
                <td className="cell-muted">{shortDate(order.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
