import { BottomNav } from "@/components/customer/BottomNav";
import { CartProvider } from "@/components/customer/CartProvider";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="customer-stage">
      <div className="phone-shell">
        <CartProvider>
          <div className="customer-screen">{children}</div>
          <BottomNav />
        </CartProvider>
      </div>
    </div>
  );
}
