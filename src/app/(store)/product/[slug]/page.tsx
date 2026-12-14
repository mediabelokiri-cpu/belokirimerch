import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { getSiteUrl } from "@/config/env";
import { getProductDetailBySlug } from "@/services/catalog.service";
import { getBrandSettings } from "@/services/public-storefront.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductDetailBySlug(slug);
  if (!detail) return { title: "Product" };

  return {
    title: detail.product.meta_title || detail.product.name,
    description:
      detail.product.meta_description || detail.product.description.slice(0, 155),
    openGraph: detail.images[0]?.image_url
      ? { images: [detail.images[0].image_url] }
      : undefined,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detail, brand] = await Promise.all([
    getProductDetailBySlug(slug),
    getBrandSettings(),
  ]);

  if (!detail) {
    notFound();
  }

  const productUrl = `${getSiteUrl()}/product/${detail.product.slug}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-8 text-xs font-heading uppercase tracking-[0.16em] text-[#A3A3A3]">
        <Link href="/shop" className="hover:text-white">
          SHOP
        </Link>
        {detail.category ? (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/shop?category=${encodeURIComponent(detail.category.slug)}`}
              className="hover:text-white"
            >
              {detail.category.name}
            </Link>
          </>
        ) : null}
        <span className="mx-2">/</span>
        <span className="text-white">{detail.product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6">
          <ProductGallery
            productName={detail.product.name}
            images={detail.images}
          />
        </div>

        <div className="lg:col-span-6">
          <ProductPurchasePanel
            product={detail.product}
            variants={detail.variants}
            whatsappNumber={brand.whatsapp_number}
            productUrl={productUrl}
          />
        </div>
      </div>

      {detail.relatedProducts.length > 0 ? (
        <section
          aria-labelledby="related-products-heading"
          className="mt-16 border-t border-[#2A2A2A] pt-12"
        >
          <h2
            id="related-products-heading"
            className="mb-8 font-display text-3xl sm:text-4xl tracking-[0.06em] uppercase text-white"
          >
            RELATED PRODUCTS
          </h2>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {detail.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading product...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
