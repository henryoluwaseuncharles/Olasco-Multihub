import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { MenuList } from "@/components/customer/MenuList";
import { PageHeader } from "@/components/customer/PageHeader";
import { getVendor, listMenu } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ vendorId: string }> }): Promise<Metadata> {
  const { vendorId } = await params;
  const vendor = await getVendor(vendorId);
  if (!vendor) return { title: "Vendor not found", robots: { index: false, follow: false } };
  return {
    title: vendor.name,
    description: `Order ${vendor.cuisine} from ${vendor.name} in Ogbomoso on Olasco Multi Hub.`,
    alternates: { canonical: `/food/${vendor.id}` },
    openGraph: {
      title: vendor.name,
      description: `Order ${vendor.cuisine} from ${vendor.name} in Ogbomoso.`,
      url: `/food/${vendor.id}`,
      type: "website",
    },
  };
}

export default async function VendorPage({ params }: { params: Promise<{ vendorId: string }> }) {
  const { vendorId } = await params;
  const vendor = await getVendor(vendorId);
  if (!vendor) notFound();
  const items = await listMenu(vendor.id);

  return (
    <>
      <PageHeader
        title="Menu"
        backHref="/food"
        action={
          <Link href="#menu-search" className="page-header-icon-btn" aria-label="Search menu">
            <Icon name="search" size={20} />
          </Link>
        }
      />
      <MenuList vendor={vendor} items={items} />
    </>
  );
}
