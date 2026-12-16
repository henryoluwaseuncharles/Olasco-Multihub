import Link from "next/link";
import { ApplianceShop } from "@/components/customer/ApplianceShop";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/customer/PageHeader";
import { getPublicSettings, listProducts } from "@/lib/data";

export const metadata = {
  title: "Appliance",
  description: "Shop home appliances in Ogbomoso or request an appliance pickup with Olasco.",
  alternates: { canonical: "/appliances" },
};

export default async function AppliancesPage() {
  const [products, settings] = await Promise.all([listProducts(), getPublicSettings()]);

  return (
    <>
      <PageHeader
        title="Appliance"
        action={
          <Link href="#appliance-search" className="page-header-icon-btn" aria-label="Search appliances">
            <Icon name="search" size={20} />
          </Link>
        }
      />
      <div className="page-intro page-pad">
        <h2>Appliance service</h2>
        <p>Shop from our catalogue or let us collect an appliance you bought elsewhere.</p>
      </div>
      <ApplianceShop products={products} settings={settings} />
    </>
  );
}
