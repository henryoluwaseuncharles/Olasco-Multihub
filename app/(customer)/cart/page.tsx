import { PageHeader } from "@/components/customer/PageHeader";
import { CartView } from "@/components/customer/CartView";

export const metadata = {
  title: "Your Cart",
  robots: { index: false, follow: false },
  alternates: { canonical: "/cart" },
};

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" backHref="/food" />
      <CartView />
    </>
  );
}
