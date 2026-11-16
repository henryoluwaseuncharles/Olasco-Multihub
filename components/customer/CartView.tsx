"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import { useCart } from "./CartProvider";

export function CartView() {
  const { vendors, ready, count, add, decrement, setQty, clear } = useCart();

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

      {vendors.map((group) => {
        const groupCount = group.items.reduce((sum, line) => sum + line.qty, 0);
        const groupTotal = group.items.reduce((sum, line) => sum + line.qty * line.price, 0);

        return (
          <section className="panel" key={group.vendorId}>
            <div className="panel-head">
              <h2>{group.vendorName}</h2>
              <span>
                {groupCount} {groupCount === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="cart-lines">
              {group.items.map((line) => (
                <div className="cart-line" key={line.id}>
                  <div className="cart-line-copy">
                    <b>{line.name}</b>
                    <span>{naira(line.price)} each</span>
                  </div>
                  <div className="stepper stepper-sm">
                    <button
                      type="button"
                      onClick={() => decrement(group.vendorId, line.id)}
                      aria-label={`Remove one ${line.name}`}
                    >
                      <Icon name="minus" size={14} />
                    </button>
                    <b>{line.qty}</b>
                    <button
                      type="button"
                      onClick={() => add({ id: group.vendorId, name: group.vendorName }, line)}
                      aria-label={`Add one ${line.name}`}
                    >
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <span className="cart-line-total">{naira(line.price * line.qty)}</span>
                  <button
                    type="button"
                    className="cart-line-remove"
                    onClick={() => setQty(group.vendorId, line.id, 0)}
                    aria-label={`Remove ${line.name} from cart`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              ))}
            </div>

            <Link href={`/food/${group.vendorId}`} className="add-more-link">
              <Icon name="plus" size={15} /> Add more items
            </Link>

            <div className="cart-group-total">
              <span>Subtotal</span>
              <b>{naira(groupTotal)}</b>
            </div>

            <Link
              href={`/checkout?vendor=${group.vendorId}`}
              className="btn btn-primary btn-block btn-lg"
            >
              Checkout · {naira(groupTotal)}
            </Link>
          </section>
        );
      })}

      <p className="checkout-fineprint">
        Each restaurant is sent to Olasco as a separate order on WhatsApp for confirmation.
      </p>
    </div>
  );
}
