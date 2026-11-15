import Link from "next/link";
import { ActionButton } from "@/components/admin/ActionButton";
import { markOrderPaid } from "@/app/actions/admin";
import { listOrders } from "@/lib/data";
import { naira, shortDate } from "@/lib/format";
import { TYPE_LABEL, statusTone } from "@/lib/types";

export const metadata = { title: "Payments · Olasco Admin" };

export default async function AdminPaymentsPage() {
  const orders = await listOrders();
  const live = orders.filter((order) => order.status !== "Cancelled");
  const collected = live.filter((order) => order.isPaid).reduce((sum, order) => sum + order.total, 0);
  const outstanding = live
    .filter((order) => !order.isPaid)
    .reduce((sum, order) => sum + order.total, 0);
  const fees = live.reduce((sum, order) => sum + order.deliveryFee + order.serviceFee, 0);
  const unpaid = live.filter((order) => !order.isPaid);

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Payments</h1>
          <p>Collections, outstanding balances and delivery income.</p>
        </div>
      </header>

      <div className="admin-stats admin-stats-3">
        <div className="admin-stat tone-green">
          <span className="admin-stat-icon">💳</span>
          <b>{naira(collected)}</b>
          <span className="admin-stat-label">Collected</span>
          <small>{live.filter((order) => order.isPaid).length} paid orders</small>
        </div>
        <div className="admin-stat tone-red">
          <span className="admin-stat-icon">⏳</span>
          <b>{naira(outstanding)}</b>
          <span className="admin-stat-label">Outstanding</span>
          <small>{unpaid.length} unpaid orders</small>
        </div>
        <div className="admin-stat tone-brand">
          <span className="admin-stat-icon">🚚</span>
          <b>{naira(fees)}</b>
          <span className="admin-stat-label">Delivery &amp; service fees</span>
          <small>Earned on live orders</small>
        </div>
      </div>

      {unpaid.length > 0 ? (
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Waiting for payment</h2>
              <p>Mark cash or transfer payments as received</p>
            </div>
          </div>
          <div className="unpaid-grid">
            {unpaid.map((order) => (
              <div className="unpaid-card" key={order.id}>
                <div>
                  <Link href={`/admin/orders/${order.orderNo}`} className="table-link">
                    {order.orderNo}
                  </Link>
                  <span>
                    {order.customerName} · {TYPE_LABEL[order.type]}
                  </span>
                  <span className={`status-pill is-${statusTone(order.status)}`}>{order.status}</span>
                </div>
                <b>{naira(order.total)}</b>
                <ActionButton
                  action={markOrderPaid.bind(null, order.orderNo)}
                  className="btn btn-sm btn-primary"
                >
                  Mark paid
                </ActionButton>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="admin-card admin-card-flush">
        <div className="admin-card-head admin-card-head-pad">
          <div>
            <h2>Payment ledger</h2>
            <p>Every order and its payment status</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Placed</th>
                <th>Amount</th>
                <th>Status</th>
                <th className="th-right" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link href={`/admin/orders/${order.orderNo}`} className="table-link">
                      {order.orderNo}
                    </Link>
                  </td>
                  <td>{order.customerName}</td>
                  <td className="cell-muted">{order.payMethod}</td>
                  <td className="cell-muted">{shortDate(order.createdAt)}</td>
                  <td className="cell-money">{naira(order.total)}</td>
                  <td>
                    <span className={`status-pill ${order.isPaid ? "is-done" : "is-new"}`}>
                      {order.isPaid ? "Paid" : "Unpaid"}
                    </span>
                  </td>
                  <td>
                    {!order.isPaid && order.status !== "Cancelled" ? (
                      <ActionButton
                        action={markOrderPaid.bind(null, order.orderNo)}
                        className="btn btn-sm btn-ghost"
                      >
                        Mark paid
                      </ActionButton>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
