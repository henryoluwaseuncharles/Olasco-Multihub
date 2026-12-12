import { PageHeader } from "@/components/customer/PageHeader";
import { RestaurantBrowser } from "@/components/customer/RestaurantBrowser";
import { listVendors } from "@/lib/data";

export const metadata = { title: "Food ? Olasco Multi Hub" };
export const dynamic = "force-dynamic";

export default async function FoodPage() {
  const vendors = await listVendors();

  return (
    <>
      <PageHeader title="Food" />
      <main className="page-pad">
        <div className="page-intro">
          <h2>What are you craving?</h2>
          <p>Fresh meals from restaurants around Ogbomoso, delivered by Olasco riders.</p>
        </div>
        <RestaurantBrowser vendors={vendors} />
      </main>
    </>
  );
}
