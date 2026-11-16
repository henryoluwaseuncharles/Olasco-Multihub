import { PageHeader } from "@/components/customer/PageHeader";
import { CartView } from "@/components/customer/CartView";

export const metadata = { title: "Your Cart · Olasco Multi Hub" };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" backHref="/food" />
      <CartView />
    </>
  );
}
