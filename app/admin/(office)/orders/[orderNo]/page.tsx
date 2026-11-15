import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { OrderControls } from "@/components/admin/OrderControls";
import { getOrderByNo, getOrderHistory, getOrderItems, listRiders } from "@/lib/data";
import { clockLabel, naira, shortDate } from "@/lib/format";
import { FLOWS, TYPE_ICON, TYPE_LABEL, isFinal, nextStatus, statusTone } from "@/lib/types";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  const order = await getOrderByNo(orderNo);
  if (!order) notFound();

  const [items, history, riders] = await Promise.all([
    getOrderItems(order.id),
    getOrderHistory(order.id),
    listRiders(),
  ]);
  const flow = FLOWS[order.type];
  const currentIndex = flow.indexOf(order.status);
  const next = isFinal(order.status) ? null : nextStatus(order.type, order.status);

  return (
    <div className="admin-page">
      <div className="detail-head">
        <Link href="/admin/orders" className="back-link">
          <Icon name="arrow-left" size={16} /> Orders
        </Link>
        <div className="detail-title-row">
          <div>
            <h1>
              {TYPE_ICON[order.type]} {order.orderNo}
            </h1>
            <p>
              {TYPE_LABEL[order.type]}
              {order.orderMode === "pickup" ? " · Pick up for me" : ""} · Placed{" "}
              {shortDate(order.createdAt)}
            </p>
          </div>
          <span className={`status-pill is-${statusTone(order.status)}`}>{order.status}</span>
        </div>
      </div>

      <div className="status-track">
        {flow.map((status, index) => (
          <div
            key={status}
            className={`status-track-step ${index < currentIndex ? "is-done" : ""} ${
              index === currentIndex && order.status !== "Cancelled" ? "is-now" : ""
            }`}
          >
            <span className="status-track-dot">
              {index < currentIndex ? <Icon name="check" size={10} /> : null}
            </span>
            {status}
          </div>
        ))}
        {order.status === "Cancelled" ? <div className="status-track-step is-cancelled">Cancelled</div> : null}
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Customer & delivery</h2>
                <p>Who placed this order and where it goes</p>
              </div>
              <a className="btn btn-sm btn-ghost" href={`tel:${order.customerPhone}`}>
                <Icon name="phone" size={14} /> Call
              </a>
            </div>

            <div className="detail-rows">
              <div className="detail-row">
                <span>Customer</span>
                <b>{order.customerName}</b>
              </div>
              <div className="detail-row">
                <span>Phone</span>
                <b>{order.customerPhone}</b>
              </div>
              {order.vendorName ? (
                <div className="detail-row">
                  <span>Restaurant</span>
                  <b>{order.vendorName}</b>
                </div>
              ) : null}
              {order.type !== "parcel" ? (
                <div className="detail-row">
                  <span>Delivery address</span>
                  <b>{order.customerAddress}</b>
                </div>
              ) : null}
              {order.pickupAddress ? (
                <div className="detail-row">
                  <span>Pick-up</span>
                  <b>{order.pickupAddress}</b>
                </div>
              ) : null}
              {order.dropoffAddress ? (
                <div className="detail-row">
                  <span>Drop-off</span>
                  <b>{order.dropoffAddress}</b>
                </div>
              ) : null}
              {order.senderPhone ? (
                <div className="detail-row">
                  <span>Sender phone</span>
                  <b>{order.senderPhone}</b>
                </div>
              ) : null}
              {order.receiverName ? (
                <div className="detail-row">
                  <span>Receiver</span>
                  <b>
                    {order.receiverName}
                    {order.receiverPhone ? ` · ${order.receiverPhone}` : ""}
                  </b>
                </div>
              ) : null}
              {order.note ? (
                <div className="detail-row">
                  <span>Note</span>
                  <b>{order.note}</b>
                </div>
              ) : null}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Items</h2>
                <p>{items.length} line{items.length === 1 ? "" : "s"} on this order</p>
              </div>
            </div>
            <div className="item-list">
              {items.map((item) => (
                <div className="item-row" key={item.id}>
                  <span>
                    <b>{item.qty} ×</b> {item.name}
                  </span>
                  <b>{naira(item.price * item.qty)}</b>
                </div>
              ))}
            </div>
            <div className="detail-totals">
              <div>
                <span>Subtotal</span>
                <span>{naira(order.subtotal)}</span>
              </div>
              <div>
                <span>Delivery fee</span>
                <span>{naira(order.deliveryFee)}</span>
              </div>
              <div>
                <span>Service fee</span>
                <span>{naira(order.serviceFee)}</span>
              </div>
              <div className="detail-total-line">
                <span>Total</span>
                <span>{naira(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Order history</h2>
                <p>Every status change on this order</p>
              </div>
            </div>
            <ol className="admin-timeline">
              {[...history].reverse().map((entry) => (
                <li key={entry.id}>
                  <span className="admin-timeline-dot" />
                  <div>
                    <b>{entry.status}</b>
                    {entry.note ? <span>{entry.note}</span> : null}
                  </div>
                  <time>{clockLabel(entry.createdAt)}</time>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="detail-side">
          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Actions</h2>
                <p>Move this order forward</p>
              </div>
            </div>
            <OrderControls
              orderNo={order.orderNo}
              next={next}
              isPaid={Boolean(order.isPaid)}
              canCancel={order.status !== "Delivered" && order.status !== "Cancelled"}
              riders={riders}
              riderId={order.riderId}
            />
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Payment</h2>
              </div>
              <span className={`status-pill ${order.isPaid ? "is-done" : "is-new"}`}>
                {order.isPaid ? "Paid" : "Unpaid"}
              </span>
            </div>
            <div className="detail-rows">
              <div className="detail-row">
                <span>Method</span>
                <b>{order.payMethod}</b>
              </div>
              <div className="detail-row">
                <span>Amount</span>
                <b>{naira(order.total)}</b>
              </div>
              {order.riderName ? (
                <div className="detail-row">
                  <span>Rider</span>
                  <b>{order.riderName}</b>
                </div>
              ) : null}
            </div>
          </section>

          <Link href="/admin/orders" className="back-link back-link-center">
            <Icon name="arrow-left" size={15} /> Back to all orders
          </Link>
        </aside>
      </div>
    </div>
  );
}
