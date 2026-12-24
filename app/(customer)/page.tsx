import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { InstallAppButton } from "@/components/customer/InstallAppButton";
import { HomeVendorSearch } from "@/components/customer/HomeVendorSearch";
import { getPublicSettings, listVendors } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/" },
};

const services: {
  href: string;
  title: string;
  copy: string;
  icon: IconName;
  tone: string;
}[] = [
  {
    href: "/food",
    title: "Food",
    copy: "From your favourite restaurants",
    icon: "utensils",
    tone: "tone-food",
  },
  {
    href: "/parcel",
    title: "Pick up and delivery",
    copy: "Send or collect anything",
    icon: "box",
    tone: "tone-parcel",
  },
  {
    href: "/appliances",
    title: "Appliance",
    copy: "Buy from us or we pick up",
    icon: "tv",
    tone: "tone-appliance",
  },
];

export default async function HomePage() {
  const [settings, vendors] = await Promise.all([getPublicSettings(), listVendors()]);

  return (
    <>
      <header className="home-hero">
        <img src="/food-hero.jpg" alt="" className="home-hero-image" />
        <div className="home-hero-overlay" />
        <div className="home-hero-content">
          <div className="hero-bar">
            <div className="brand">
              OLASCO <span>MULTIHUB</span>
            </div>
            <InstallAppButton />
          </div>
          <div className="hero-tag">More Than Just a Delivery Service!</div>
          <h1 className="hero-title">What do you need today?</h1>
          <p className="hero-sub">Food, pick up and delivery, and home appliances in Ogbomoso.</p>
          <div className="hero-badges">
            <span>
              <Icon name="check" size={13} /> Fast
            </span>
            <span>
              <Icon name="shield" size={13} /> Safe
            </span>
            <span>
              <Icon name="truck" size={13} /> Reliable
            </span>
            <span>
              <Icon name="wallet" size={13} /> Affordable
            </span>
          </div>
        </div>
      </header>

      <main className="page-pad">
        <div className="section-heading">
          <h2>Our services</h2>
          <span>Pick one to get started</span>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <Link href={service.href} key={service.href} className={`service-card ${service.tone}`}>
              <span className="service-icon">
                <Icon name={service.icon} size={24} />
              </span>
              <b>{service.title}</b>
              <small>{service.copy}</small>
              <span className="service-go">
                <Icon name="chevron-right" size={16} />
              </span>
            </Link>
          ))}
        </div>

        <div className="section-heading">
          <h2>All restaurants</h2>
        </div>

        <HomeVendorSearch vendors={vendors} />

        <div className="trust-strip">
          <div>
            <b>4.7★</b>
            <span>Average rating</span>
          </div>
          <div>
            <b>30 min</b>
            <span>Average delivery</span>
          </div>
          <div>
            <b>100%</b>
            <span>Olasco riders</span>
          </div>
        </div>

        <footer className="home-foot">
          <p className="home-foot-brand">Olasco Multihub · {settings.businessAddress}</p>
          <nav className="home-foot-links" aria-label="Legal">
            <Link href="/terms">Terms</Link>
            <span aria-hidden="true">·</span>
            <Link href="/refund-policy">Refund Policy</Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacy-policy">Privacy Policy</Link>
          </nav>
        </footer>
      </main>
    </>
  );
}
