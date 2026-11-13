import { PageHeader } from "@/components/customer/PageHeader";
import { CheckoutForm } from "@/components/customer/CheckoutForm";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Checkout · Olasco Multi Hub" };

export default function CheckoutPage() {
  const settings = getSettings();

  return (
    <>
      <PageHeader title="Checkout" backHref="/food" />
      <CheckoutForm settings={settings} />
    </>
  );
}
