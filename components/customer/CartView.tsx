"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { naira } from "@/lib/format";
import type { PublicSettings } from "@/lib/types";
import { useCart } from "./CartProvider";

export function CartView({ settings }: { settings: PublicSettings }) {
  const { cart, ready, count, subtotal, add, decrement, setQty, clear } = useCart();

  if (!ready) {
    return (
      <div className="page-pad">
        <div className="skeleton-block" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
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

  const delivery = settings.baseFee;
  const service = Math.round((subtotal * settings.serviceFeePct) / 100);
  const total = subtotal + delivery + service;

  return (
    <div className="page-pad checkout">
      <div className="checkout-vendor">
        <span className="checkout-vendor-icon">
          <Icon name="utensils" size={20} />
        </span>
        <div>
          <span>Ordering from</span>
          <b>{cart.vendorName}</b>
        </div>
        <button type="button" className="link-btn danger" onClick={clear}>
          Clear
        </button>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Your cart</h2>
          <span>
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="cart-lines">
          {cart.items.map((line) => (
            <div className="cart-line" key={line.id}>
              <div className="cart-line-copy">
                <b>{line.name}</b>
                <span>{naira(line.price)} each</span>
              </div>
              <div className="stepper stepper-sm">
                <button
                  type="button"
                  onClick={() => decrement(line.id)}
                  aria-label={`Remove one ${line.name}`}
                >
                  <Icon name="minus" size={14} />
                </button>
                <b>{line.qty}</b>
                <button
                  type="button"
                  onClick={() => add({ id: cart.vendorId, name: cart.vendorName }, line)}
                  aria-label={`Add one ${line.name}`}
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
              <span className="cart-line-total">{naira(line.price * line.qty)}</span>
              <button
                type="button"
                className="cart-line-remove"
                onClick={() => setQty(line.id, 0)}
                aria-label={`Remove ${line.name} from cart`}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <Link href={`/food/${cart.vendorId}`} className="add-more-link">
        <Icon name="plus" size={15} /> Add more items
      </Link>

      <section className="summary">
        <div>
          <span>Subtotal</span>
          <span>{naira(subtotal)}</span>
        </div>
        <div>
          <span>Delivery fee</span>
          <span>{naira(delivery)}</span>
        </div>
        <div>
          <span>Service fee ({settings.serviceFeePct}%)</span>
          <span>{naira(service)}</span>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <span>{naira(total)}</span>
        </div>
      </section>

      <Link href="/checkout" className="btn btn-primary btn-block btn-lg">
        Proceed to checkout · {naira(total)}
      </Link>
      <p className="checkout-fineprint">
        Your order details will be sent to Olasco on WhatsApp for confirmation.
      </p>
    </div>
  );
}
