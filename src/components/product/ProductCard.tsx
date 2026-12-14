import Image from "next/image";
import Link from "next/link";
import { formatCurrencyIDR } from "@/lib/utils/format";
import type { StoreProductCardItem } from "@/services/public-storefront.service";

interface ProductCardProps {
  product: StoreProductCardItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const hasDiscount =
    product.discount_price !== null &&
    product.discount_price < product.base_price;
  const effectivePrice = hasDiscount
    ? (product.discount_price as number)
    : product.base_price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.base_price - (product.discount_price as number)) /
          product.base_price) *
          100
      )
    : 0;

  const isOutOfStock = product.total_stock <= 0;
  const isLowStock = product.total_stock > 0 && product.total_stock <= 5;

  return (
    <article className="group flex flex-col bg-white text-[#080808] border border-white/15 transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#F5F5F5]"
      >
        {product.primary_image_url ? (
          <Image
            src={product.primary_image_url}
            alt={product.primary_image_alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center border-b border-[#E5E5E5] bg-[#F5F5F5] p-4 text-center">
            <span className="font-display text-3xl tracking-[0.12em] text-[#080808]/25">
              BELOKIRI®
            </span>
            <span className="mt-1 font-heading text-[10px] uppercase tracking-[0.2em] text-[#737373]">
              STUDIO IMAGE PENDING
            </span>
          </div>
        )}

        {/* Top Labels */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hasDiscount ? (
            <span className="bg-[#C92828] px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              -{discountPercent}%
            </span>
          ) : null}
          {product.is_new_arrival && !isOutOfStock ? (
            <span className="bg-[#080808] px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              NEW
            </span>
          ) : null}
          {isOutOfStock ? (
            <span className="bg-[#080808] px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-white">
              SOLD OUT
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="font-heading text-base font-bold uppercase tracking-[0.06em] text-[#080808] group-hover:text-[#C92828] transition-colors line-clamp-2"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-end justify-between gap-2 border-t border-[#E5E5E5] pt-3">
          <div className="flex flex-col">
            <span className="font-heading text-base font-bold tracking-[0.04em] text-[#080808]">
              {formatCurrencyIDR(effectivePrice)}
            </span>
            {hasDiscount ? (
              <span className="text-xs text-[#737373] line-through">
                {formatCurrencyIDR(product.base_price)}
              </span>
            ) : null}
          </div>

          <span
            className={
              isOutOfStock
                ? "font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[#C92828]"
                : isLowStock
                ? "font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[#C92828]"
                : "font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-[#525252]"
            }
          >
            {isOutOfStock
              ? "OUT OF STOCK"
              : isLowStock
              ? `LOW (${product.total_stock})`
              : "IN STOCK"}
          </span>
        </div>
      </div>
    </article>
  );
}
