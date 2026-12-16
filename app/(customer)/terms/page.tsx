import type { Metadata } from "next";
import { PageHeader } from "@/components/customer/PageHeader";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and conditions for using Olasco Multi Hub services.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms and Conditions" />
      <main className="page-pad legal-page">
        <p className="legal-updated">Last updated: 13 December 2026</p>

        <section className="legal-section">
          <h2>1. About Olasco Multi Hub</h2>
          <p>
            Olasco Multi Hub provides food ordering, pickup &amp; delivery, and appliance purchase/pickup
            services in Ogbomoso, Oyo State. By using this website, you agree to these terms.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Orders and confirmation</h2>
          <p>
            Placing an order on this website sends your order details to Olasco via WhatsApp for confirmation.
            An order is only confirmed after Olasco reviews availability, delivery details, and total cost with you on WhatsApp.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Prices and availability</h2>
          <p>
            Menu prices, product prices, and availability can change. Items marked “Price on request” require confirmation before ordering.
            Delivery fees (if any) are confirmed on WhatsApp before dispatch.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Delivery</h2>
          <p>
            Delivery times are estimates and may vary due to traffic, weather, vendor preparation time, or item availability.
            Please provide accurate pickup/delivery details and a reachable phone number.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Your responsibilities</h2>
          <p>
            You agree to provide correct information, be available to receive calls/messages about your order, and inspect items on delivery where possible.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Cancellations and refunds</h2>
          <p>
            Cancellations and refunds are handled under our Refund Policy. Please review it before placing an order.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Contact</h2>
          <p>
            For help with an order, contact Olasco Multi Hub on WhatsApp: <a className="legal-link" href="https://wa.me/2348071472771">08071472771</a>.
          </p>
        </section>
      </main>
    </>
  );
}
