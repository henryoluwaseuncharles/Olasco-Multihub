"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { useCart } from "./CartProvider";

export function CartView() {
  const { vendors, ready, count, add, decrement, setQty, removeOrderList, clear } = useCart();

  if (!ready) {
    return (
      <div className="page-pad">
        <div className="skeleton-block" />
      </div>
    );
  }

  if (vendors.length === 0) {
    return (
      <div className="page-pad">
        <div className="empty-state">
          <span className="empty-emoji">🛒</span>
          <b>Your cart is empty</b>
          <p>Add meals from a restaurant and they will be saved here until you check out.</p>
          <Link href="/food" className="btn btn-primary">
            Browse restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-pad checkout">
      <div className="cart-top">
        <span>
          <b>{count}</b> {count === 1 ? "item" : "items"} from {vendors.length}{" "}
          {vendors.length === 1 ? "restaurant" : "restaurants"}
        </span>
        <button type="button" className="link-btn danger" onClick={clear}>
          Clear all
        </button>
      </div>

      {vendors.map((vendor) => {
        const orderLists = vendor.orderLists.filter((list) => list.items.length > 0);
        const vendorCount = orderLists.reduce(
          (sum, list) => sum + list.items.reduce((listSum, line) => listSum + line.qty, 0),
          0,
        );
        const vendorTotal = orderLists.reduce(
          (sum, list) => sum + list.items.reduce((listSum, line) => listSum + line.qty * line.price, 0),
          0,
        );

        return (
          <section className="panel" key={vendor.vendorId}>
            <div className="panel-head">
              <h2>{vendor.vendorName}</h2>
              <span>
                {orderLists.length} {orderLists.length === 1 ? "order list" : "order lists"}
              </span>
            </div>

            {orderLists.map((orderList, index) => {
              const listCount = orderList.items.reduce((sum, line) => sum + line.qty, 0);
              const listTotal = orderList.items.reduce((sum, line) => sum + line.qty * line.price, 0);

              return (
                <div className="cart-order-list" key={orderList.id}>
                  <div className="cart-order-head">
                    <b>Order list {index + 1}</b>
                    <span>{listCount} {listCount === 1 ? "item" : "items"}</span>
                    <button
                      type="button"
                      className="link-btn danger"
                      onClick={() => removeOrderList(vendor.vendorId, orderList.id)}
                    >
                      Remove list
                    </button>
                  </div>
                  <div className="cart-lines">
                    {orderList.items.map((line) => (
                      <div className="cart-line" key={line.id}>
                        <div className="cart-line-copy">
                          <b>{line.name}</b>
                          <span>{naira(line.price)} each</span>
                        </div>
                        <div className="stepper stepper-sm">
                          <button
                            type="button"
                            onClick={() => decrement(vendor.vendorId, orderList.id, line.id)}
                            aria-label={`Remove one ${line.name}`}
                          >
                            <Icon name="minus" size={14} />
                          </button>
                          <b>{line.qty}</b>
                          <button
                            type="button"
                            onClick={() => add({ id: vendor.vendorId, name: vendor.vendorName }, line, orderList.id)}
                            aria-label={`Add one ${line.name}`}
                          >
                            <Icon name="plus" size={14} />
                          </button>
                        </div>
                        <span className="cart-line-total">{naira(line.price * line.qty)}</span>
                        <button
                          type="button"
                          className="cart-line-remove"
                          onClick={() => setQty(vendor.vendorId, orderList.id, line.id, 0)}
                          aria-label={`Remove ${line.name} from order list ${index + 1}`}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <Link
                    href={`/food/${vendor.vendorId}?orderList=${encodeURIComponent(orderList.id)}`}
                    className="add-more-link"
                  >
                    <Icon name="plus" size={15} /> Add items to this list
                  </Link>
                  <div className="cart-group-total">
                    <span>List subtotal</span>
                    <b>{naira(listTotal)}</b>
                  </div>
                </div>
              );
            })}

            <div className="cart-group-total">
              <span>{vendorCount} items · vendor subtotal</span>
              <b>{naira(vendorTotal)}</b>
            </div>

            <Link
              href={`/checkout?vendor=${vendor.vendorId}`}
              className="btn btn-primary btn-block btn-lg"
            >
              Checkout all lists · {naira(vendorTotal)}
            </Link>
          </section>
        );
      })}

      <p className="checkout-fineprint">
        Each vendor checks out once, with each order list kept separate for the restaurant and rider.
      </p>
    </div>
  );
}
