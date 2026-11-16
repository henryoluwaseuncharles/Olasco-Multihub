import { PageHeader } from "@/components/customer/PageHeader";
import { CartView } from "@/components/customer/CartView";
import { getPublicSettings } from "@/lib/data";

export const metadata = { title: "Your Cart · Olasco Multi Hub" };

export default async function CartPage() {
  const settings = await getPublicSettings();

  return (
    <>
      <PageHeader title="Your cart" backHref="/food" />
      <CartView settings={settings} />
    </>
  );
}
