import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { getCustomerWishlistProducts } from "@/services/account.service";
import { requireAuthenticatedUser } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Wishlist",
};

async function AccountWishlistContent() {
  const ctx = await requireAuthenticatedUser("/account/login?next=/account/wishlist");
  const products = await getCustomerWishlistProducts(ctx.userId);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            SAVED ITEMS
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            WISHLIST
          </h1>
        </div>
        <Link
          href="/account/profile"
          className="inline-flex min-h-[40px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
        >
          PROFILE
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
            Your wishlist is empty.
          </p>
          <div className="mt-6">
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white"
            >
              EXPLORE SHOP
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

export default function AccountWishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading wishlist...
          </div>
        }
      >
        <AccountWishlistContent />
      </Suspense>
    </div>
  );
}
