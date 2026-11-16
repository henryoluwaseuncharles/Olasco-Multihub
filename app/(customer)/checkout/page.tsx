import { PageHeader } from "@/components/customer/PageHeader";
import { CheckoutForm } from "@/components/customer/CheckoutForm";
import { getPublicSettings } from "@/lib/data";

export const metadata = { title: "Checkout · Olasco Multi Hub" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ vendor?: string }>;
}) {
  const [{ vendor }, settings] = await Promise.all([searchParams, getPublicSettings()]);

  return (
    <>
      <PageHeader title="Checkout" backHref="/cart" />
      <CheckoutForm settings={settings} vendorId={vendor} />
    </>
  );
}
