import type { Metadata } from "next";
import { PageHeader } from "@/components/customer/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Olasco Multi Hub.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" />
      <main className="page-pad legal-page">
        <p className="legal-updated">Last updated: 13 December 2026</p>

        <section className="legal-section">
          <h2>1. Information we collect</h2>
          <p>
            When you place an order or request a pickup, we collect the details you provide, such as your name, phone number,
            address, pickup/delivery details, and order notes.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. How we use your information</h2>
          <p>
            We use your information to confirm orders, arrange pickup/delivery, contact you about your request, improve service,
            and keep internal order records.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. WhatsApp and third-party services</h2>
          <p>
            Orders are sent through WhatsApp when you choose to place an order. Your use of WhatsApp is also subject to WhatsApp’s own terms and privacy policy.
            Our website may also use hosting and infrastructure services (such as Vercel and Firebase) to operate the app.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Local storage</h2>
          <p>
            For convenience, this website may save some details you enter (such as contact/delivery details) on your device
            so you don’t have to type them again next time. You can clear this by clearing your browser data.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Data sharing</h2>
          <p>
            We only share information when needed to fulfil your request (for example with a rider, vendor, or supplier involved in your order).
            We do not sell your personal information.
          </p>
        </section>

        <section className="legal-section">
          <h2>6. Data retention</h2>
          <p>
            We may keep order and contact records for customer service, record-keeping, and dispute resolution.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Contact</h2>
          <p>
            For privacy questions or requests, contact us on WhatsApp: <a className="legal-link" href="https://wa.me/2348071472771">08071472771</a>.
          </p>
        </section>
      </main>
    </>
  );
}
