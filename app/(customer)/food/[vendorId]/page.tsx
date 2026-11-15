import { notFound } from "next/navigation";
import { MenuList } from "@/components/customer/MenuList";
import { PageHeader } from "@/components/customer/PageHeader";
import { getVendor, listMenu } from "@/lib/data";

export default async function VendorPage({ params }: { params: Promise<{ vendorId: string }> }) {
  const { vendorId } = await params;
  const vendor = await getVendor(vendorId);
  if (!vendor) notFound();
  const items = await listMenu(vendor.id);

  return (
    <>
      <PageHeader title="Menu" backHref="/food" />
      <MenuList vendor={vendor} items={items} />
    </>
  );
}
