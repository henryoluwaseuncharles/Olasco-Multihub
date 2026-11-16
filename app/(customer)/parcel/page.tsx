import { PageHeader } from "@/components/customer/PageHeader";
import { ParcelForm } from "@/components/customer/ParcelForm";
import { getPublicSettings } from "@/lib/data";

export const metadata = { title: "Pick up and delivery · Olasco Multi Hub" };

export default async function ParcelPage() {
  const settings = await getPublicSettings();

  return (
    <>
      <PageHeader title="Pick up and delivery" />
      <ParcelForm settings={settings} />
    </>
  );
}
