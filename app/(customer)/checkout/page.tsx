import { PageHeader } from "@/components/customer/PageHeader";
import { CheckoutForm } from "@/components/customer/CheckoutForm";
import { getPublicSettings } from "@/lib/data";

export const metadata = { title: "Checkout · Olasco Multi Hub" };

export default async function CheckoutPage() {
  const settings = await getPublicSettings();

  return (
    <>
      <PageHeader title="Checkout" backHref="/food" />
      <CheckoutForm settings={settings} />
    </>
  );
}
