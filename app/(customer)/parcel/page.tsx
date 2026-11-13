import { PageHeader } from "@/components/customer/PageHeader";
import { ParcelForm } from "@/components/customer/ParcelForm";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Pick up and delivery · Olasco Multi Hub" };

export default function ParcelPage() {
  const settings = getSettings();

  return (
    <>
      <PageHeader title="Pick up and delivery" />
      <ParcelForm settings={settings} />
    </>
  );
}
