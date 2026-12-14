import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { getPublicLookbookBySlug } from "@/services/creative.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicLookbookBySlug(slug);
  if (!data) return { title: "Lookbook" };

  return {
    title: data.lookbook.title,
    description: data.lookbook.description.slice(0, 155),
    openGraph: data.lookbook.cover_image_url
      ? { images: [data.lookbook.cover_image_url] }
      : undefined,
  };
}

async function LookbookDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicLookbookBySlug(slug);
  if (!data) {
    notFound();
  }

  const { lookbook, collection, relatedProducts } = data;
  const gallery = Array.isArray(lookbook.gallery_images)
    ? lookbook.gallery_images
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-10 border-b border-[#2A2A2A] pb-6">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <Badge variant="red">CAMPAIGN LOOKBOOK</Badge>
          {collection ? (
            <Link
              href={`/collections/${collection.slug}`}
              className="border border-white/30 px-2.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-white hover:border-white"
            >
              COLLECTION: {collection.title}
            </Link>
          ) : null}
        </div>

        <h1 className="font-display text-5xl sm:text-7xl tracking-[0.04em] uppercase text-white">
          {lookbook.title}
        </h1>
        {lookbook.description ? (
          <p className="mt-4 max-w-3xl text-base text-[#D4D4D4] leading-relaxed">
            {lookbook.description}
          </p>
        ) : null}
      </div>

      {/* Editorial Image Gallery */}
      <div className="grid gap-6 md:grid-cols-2">
        {lookbook.cover_image_url ? (
          <div className="relative md:col-span-2 aspect-[16/9] overflow-hidden border border-[#2A2A2A] bg-[#121212]">
            <Image
              src={lookbook.cover_image_url}
              alt={lookbook.title}
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ) : null}

        {gallery.map((imgUrl, idx) => (
          <div
            key={`${imgUrl}-${idx}`}
            className="relative aspect-[3/4] overflow-hidden border border-[#2A2A2A] bg-[#121212]"
          >
            <Image
              src={imgUrl}
              alt={`${lookbook.title} editorial frame ${idx + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Featured / Related Products */}
      {relatedProducts.length > 0 ? (
        <section
          aria-labelledby="lookbook-products-heading"
          className="mt-16 border-t border-[#2A2A2A] pt-12"
        >
          <h2
            id="lookbook-products-heading"
            className="mb-8 font-display text-3xl sm:text-4xl tracking-[0.06em] uppercase text-white"
          >
            FEATURED IN THIS CAMPAIGN
          </h2>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function LookbookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading campaign...
        </div>
      }
    >
      <LookbookDetailContent params={params} />
    </Suspense>
  );
}
