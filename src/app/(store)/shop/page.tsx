import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopFilters } from "@/components/product/ShopFilters";
import { Badge } from "@/components/ui/Badge";
import { getShopCatalog, type ShopSortOption } from "@/services/catalog.service";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse BELOKIRI® independent dark streetwear drops and essentials.",
};

interface ShopSearchParams {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  sort?: string;
  page?: string;
}

async function ShopCatalogContent({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  const params = await searchParams;
  const sort: ShopSortOption =
    params.sort === "featured" ||
    params.sort === "price_asc" ||
    params.sort === "price_desc"
      ? params.sort
      : "latest";

  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const catalog = await getShopCatalog({
    q: params.q,
    category: params.category,
    size: params.size,
    color: params.color,
    sort,
    page,
    pageSize: 12,
  });

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.category) sp.set("category", params.category);
    if (params.size) sp.set("size", params.size);
    if (params.color) sp.set("color", params.color);
    if (sort !== "latest") sp.set("sort", sort);
    if (targetPage > 1) sp.set("page", String(targetPage));
    const qs = sp.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            OFFICIAL CATALOG
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            SHOP BELOKIRI®
          </h1>
        </div>
        <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
          {catalog.totalCount} ACTIVE ITEM{catalog.totalCount === 1 ? "" : "S"}
        </p>
      </div>

      <ShopFilters
        q={params.q}
        category={params.category}
        size={params.size}
        color={params.color}
        sort={sort}
        categories={catalog.categories}
        sizes={catalog.sizes}
        colors={catalog.colors}
      />

      {catalog.products.length > 0 ? (
        <>
          <div className="mt-10 grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {catalog.totalPages > 1 ? (
            <nav
              aria-label="Catalog pagination"
              className="mt-12 flex items-center justify-center gap-2"
            >
              {catalog.page > 1 ? (
                <Link
                  href={buildPageHref(catalog.page - 1)}
                  className="inline-flex min-h-[44px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
                >
                  PREV
                </Link>
              ) : null}

              <span className="px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
                PAGE {catalog.page} OF {catalog.totalPages}
              </span>

              {catalog.page < catalog.totalPages ? (
                <Link
                  href={buildPageHref(catalog.page + 1)}
                  className="inline-flex min-h-[44px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
                >
                  NEXT
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : (
        <div className="mt-10 border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white">
            NO MATCHING PRODUCTS FOUND
          </h2>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            Try adjusting your filters or check back once new drops are published in Admin.
          </p>
          <div className="mt-6">
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center border border-white/40 px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808]"
            >
              CLEAR FILTERS
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading catalog...
        </div>
      }
    >
      <ShopCatalogContent searchParams={searchParams} />
    </Suspense>
  );
}
