import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/customer/PageHeader";
import { ProductGallery } from "@/components/customer/ProductGallery";
import { ProductOrderForm } from "@/components/customer/ProductOrderForm";
import { getProduct, getPublicSettings } from "@/lib/data";
import { naira } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ productId: string }> }): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProduct(productId);
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };
  return {
    title: product.name,
    description: product.description || `Buy ${product.name} in Ogbomoso on Olasco Multi Hub.`,
    alternates: { canonical: `/appliances/${product.id}` },
    openGraph: {
      title: product.name,
      description: product.description || `Buy ${product.name} in Ogbomoso.`,
      url: `/appliances/${product.id}`,
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = await getProduct(productId);
  if (!product) notFound();
  const settings = await getPublicSettings();
  const photos = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  return (
    <>
      <PageHeader title="Appliance" backHref="/appliances" />
      <div className="page-pad">
        <div className="product-hero">
          <ProductGallery
            name={product.name}
            images={photos}
            emoji={product.emoji}
          />
          <span className="product-category">{product.category}</span>
        </div>

        <div className="product-summary">
          <div>
            <h1>{product.name}</h1>
            <span className={`product-stock ${product.stock < 1 ? "is-out" : product.stock <= 2 ? "is-low" : ""}`}>
              {product.stock < 1 ? "Out of stock" : product.stock <= 2 ? `Only ${product.stock} left` : "In stock"}
            </span>
          </div>
          <b className="product-price-lg">{naira(product.price)}</b>
        </div>

        {product.description ? <p className="product-description">{product.description}</p> : null}

        <div className="fact-row">
          <div className="fact">
            <Icon name="truck" size={18} />
            <b>Delivery details</b>
            <span>Confirmed on WhatsApp</span>
          </div>
          <div className="fact">
            <Icon name="shield" size={18} />
            <b>Olasco handled</b>
            <span>Checked before delivery</span>
          </div>
        </div>

        <ProductOrderForm product={product} settings={settings} />

        <div className="other-link">
          <Link href="/appliances">
            <Icon name="arrow-left" size={16} /> Back to all appliances
          </Link>
        </div>
      </div>
    </>
  );
}
