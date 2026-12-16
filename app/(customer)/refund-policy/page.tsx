import type { Metadata } from "next";
import { PageHeader } from "@/components/customer/PageHeader";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Refund and cancellation policy for Olasco Multi Hub.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <>
      <PageHeader title="Refund Policy" />
      <main className="page-pad legal-page">
        <p className="legal-updated">Last updated: 13 December 2026</p>

        <section className="legal-section">
          <h2>1. Order confirmation</h2>
          <p>
            Orders are confirmed on WhatsApp before processing or dispatch. If an item is unavailable or the final cost changes,
            we will inform you on WhatsApp before proceeding.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Cancellations</h2>
          <p>
            You can cancel before dispatch by contacting us on WhatsApp. Once food has been prepared, a rider has been dispatched,
            or a pickup has started, cancellation may not be possible or may attract a handling/delivery charge.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Wrong, missing, or damaged items</h2>
          <p>
            If you receive the wrong item, a missing item, or a damaged item, contact us on WhatsApp as soon as possible
            (ideally within 30 minutes of delivery) with your order details and a clear photo where applicable.
            We will review and offer an appropriate resolution such as replacement, pickup correction, or refund where applicable.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Appliances</h2>
          <p>
            For appliances, please inspect the item at delivery/pickup when possible. Refunds or replacements depend on the issue reported,
            the condition of the item, and confirmation with the seller/supplier where applicable.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Refund method</h2>
          <p>
            Where a refund is approved, it will be made using the agreed payment method discussed on WhatsApp.
            Processing time may depend on the payment channel used.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Contact</h2>
          <p>
            To request a cancellation or refund, contact us on WhatsApp: <a className="legal-link" href="https://wa.me/2348071472771">08071472771</a>.
          </p>
        </section>
      </main>
    </>
  );
}
