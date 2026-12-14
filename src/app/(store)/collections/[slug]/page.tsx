import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { getCollectionDetailBySlug } from "@/services/catalog.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCollectionDetailBySlug(slug);
  if (!data) return { title: "Collection" };
  return {
    title: data.collection.title,
    description: data.collection.description ?? undefined,
  };
}

async function CollectionDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCollectionDetailBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-10 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          COLLECTION
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          {data.collection.title}
        </h1>
        {data.collection.description ? (
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#D4D4D4]">
            {data.collection.description}
          </p>
        ) : null}
      </div>

      {data.products.length > 0 ? (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
            No active products assigned to this collection yet.
          </p>
          <div className="mt-6">
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center border border-white/40 px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white"
            >
              BROWSE ALL PRODUCTS
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading collection...
        </div>
      }
    >
      <CollectionDetailContent params={params} />
    </Suspense>
  );
}
