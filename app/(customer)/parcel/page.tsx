import { PageHeader } from "@/components/customer/PageHeader";
import { ParcelForm } from "@/components/customer/ParcelForm";
import { getPublicSettings } from "@/lib/data";

export const metadata = {
  title: "Pick up and delivery",
  description: "Send or collect anything in Ogbomoso with Olasco pickup and delivery.",
  alternates: { canonical: "/parcel" },
};

export default async function ParcelPage() {
  const settings = await getPublicSettings();

  return (
    <>
      <PageHeader title="Pick up and delivery" />
      <ParcelForm settings={settings} />
    </>
  );
}
