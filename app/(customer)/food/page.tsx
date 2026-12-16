import Link from "next/link";
import { Icon } from "@/components/Icon";
import { RestaurantBrowser } from "@/components/customer/RestaurantBrowser";
import { listVendors } from "@/lib/data";

export const metadata = {
  title: "Food",
  description: "Order fresh meals from restaurants around Ogbomoso, delivered by Olasco riders.",
  alternates: { canonical: "/food" },
};

export default async function FoodPage() {
  const vendors = await listVendors();

  return (
    <>
      <header className="food-hero">
        <img src="/food-hero.jpg" alt="" className="food-hero-image" />
        <div className="food-hero-overlay" />
        <div className="food-hero-top">
          <Link href="/" className="food-hero-back" aria-label="Go home">
            <Icon name="arrow-left" size={20} />
          </Link>
          <Link href="#vendor-search" className="food-hero-search" aria-label="Search vendors">
            <Icon name="search" size={20} />
          </Link>
        </div>
        <div className="food-hero-copy">
          <p className="food-hero-kicker">Olasco Multi Hub</p>
          <h1>Food</h1>
          <p>Fresh meals from restaurants around Ogbomoso, delivered by Olasco riders.</p>
        </div>
      </header>
      <main className="page-pad">
        <div className="page-intro">
          <h2>What are you craving?</h2>
          <p>Find a restaurant and place your order.</p>
        </div>
        <RestaurantBrowser vendors={vendors} />
      </main>
    </>
  );
}
