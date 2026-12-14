"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import {
  addToCartAction,
  toggleWishlistAction,
} from "@/app/actions/commerce";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { buildWhatsAppOrderUrl } from "@/lib/utils/whatsapp";
import type { Product, ProductVariant } from "@/types/database";

interface ProductPurchasePanelProps {
  product: Product;
  variants: ProductVariant[];
  whatsappNumber: string;
  productUrl: string;
  initialWishlisted?: boolean;
}

export function ProductPurchasePanel({
  product,
  variants,
  whatsappNumber,
  productUrl,
  initialWishlisted = false,
}: ProductPurchasePanelProps) {
  const defaultVariant =
    variants.find((v) => v.stock_quantity > 0) ?? variants[0] ?? null;

  const [selectedColor, setSelectedColor] = useState<string>(
    defaultVariant?.color ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    defaultVariant?.size ?? ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, startTransition] = useTransition();

  const colors = Array.from(new Set(variants.map((v) => v.color)));
  const sizes = Array.from(new Set(variants.map((v) => v.size)));

  const activeVariant =
    variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    ) ?? null;

  const basePrice = Number(product.base_price);
  const discountPrice =
    product.discount_price !== null ? Number(product.discount_price) : null;
  const effectivePrice = Number(
    activeVariant?.price_override ?? discountPrice ?? basePrice
  );
  const hasDiscount = effectivePrice < basePrice;

  const stock = activeVariant?.stock_quantity ?? 0;
  const isAvailable = Boolean(activeVariant && stock > 0);

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    setFeedback(null);
    const matching =
      variants.find((v) => v.color === color && v.size === selectedSize) ??
      variants.find((v) => v.color === color && v.stock_quantity > 0) ??
      variants.find((v) => v.color === color);
    if (matching) {
      setSelectedSize(matching.size);
      setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, matching.stock_quantity))));
    }
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setFeedback(null);
    const matching =
      variants.find((v) => v.color === selectedColor && v.size === size) ??
      variants.find((v) => v.size === size);
    if (matching) {
      setSelectedColor(matching.color);
      setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, matching.stock_quantity))));
    }
  };

  const handleAddToCart = () => {
    if (!activeVariant || !isAvailable) return;
    setFeedback(null);

    startTransition(async () => {
      const res = await addToCartAction(activeVariant.id, quantity);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error ?? "Could not add to cart." });
        return;
      }
      setFeedback({ type: "success", text: "Added to shopping cart." });
    });
  };

  const handleWishlist = () => {
    startTransition(async () => {
      const res = await toggleWishlistAction(product.id);
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: res.error ?? "Sign in to manage wishlist.",
        });
        return;
      }
      setWishlisted(Boolean(res.wishlisted));
    });
  };

  const whatsappUrl =
    activeVariant && isAvailable
      ? buildWhatsAppOrderUrl(whatsappNumber, {
          productName: product.name,
          sku: activeVariant.sku,
          size: activeVariant.size,
          color: activeVariant.color,
          quantity,
          unitPrice: effectivePrice,
          productUrl,
        })
      : null;

  return (
    <div className="flex flex-col gap-6 border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8">
      <div className="border-b border-[#2A2A2A] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
            SKU: {activeVariant?.sku ?? "N/A"}
          </span>
          {isAvailable ? (
            <Badge variant={stock <= 5 ? "red" : "white"}>
              {stock <= 5 ? `LOW STOCK (${stock})` : `IN STOCK (${stock})`}
            </Badge>
          ) : (
            <Badge variant="muted">OUT OF STOCK</Badge>
          )}
        </div>

        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.04em] uppercase text-white">
          {product.name}
        </h1>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="font-display text-3xl tracking-[0.04em] text-white">
            {formatCurrencyIDR(effectivePrice)}
          </span>
          {hasDiscount ? (
            <span className="text-base text-[#737373] line-through">
              {formatCurrencyIDR(basePrice)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Color Selector */}
      {colors.length > 0 ? (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#D4D4D4] mb-2">
            COLOR: <span className="text-white">{selectedColor}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const hasAnyStock = variants.some(
                (v) => v.color === color && v.stock_quantity > 0
              );
              const active = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleSelectColor(color)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] border px-4 py-2 font-heading text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                    active
                      ? "border-[#C92828] bg-[#C92828] text-white"
                      : hasAnyStock
                      ? "border-[#2A2A2A] bg-[#080808] text-white hover:border-white"
                      : "border-[#1F1F1F] bg-[#080808] text-[#525252] line-through"
                  )}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Size Selector */}
      {sizes.length > 0 ? (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#D4D4D4] mb-2">
            SIZE: <span className="text-white">{selectedSize}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variantForCombo = variants.find(
                (v) => v.color === selectedColor && v.size === size
              );
              const comboInStock = Boolean(
                variantForCombo && variantForCombo.stock_quantity > 0
              );
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSelectSize(size)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-[44px] min-w-[52px] border px-4 py-2 font-heading text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                    active
                      ? "border-white bg-white text-[#080808]"
                      : comboInStock
                      ? "border-[#2A2A2A] bg-[#080808] text-white hover:border-white"
                      : "border-[#1F1F1F] bg-[#080808] text-[#525252] line-through"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Quantity Selector */}
      <div className="flex flex-col gap-2">
        <span className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#D4D4D4]">
          QUANTITY
        </span>
        <div className="inline-flex w-fit items-center border border-[#2A2A2A] bg-[#080808]">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!isAvailable || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="inline-flex h-11 w-11 items-center justify-center text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-[44px] text-center font-heading text-sm font-bold text-white"
          >
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!isAvailable || quantity >= stock}
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            className="inline-flex h-11 w-11 items-center justify-center text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 border p-3.5 text-sm",
            feedback.type === "error"
              ? "border-[#C92828] bg-[#C92828]/15 text-white"
              : "border-[#22C55E] bg-[#22C55E]/10 text-white"
          )}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            ) : null}
            {feedback.text}
          </span>
          {feedback.type === "success" ? (
            <Link
              href="/cart"
              className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#C92828]"
            >
              VIEW CART
            </Link>
          ) : null}
        </div>
      ) : null}

      {/* Primary Action Buttons */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-3">
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            disabled={!isAvailable || isPending}
            onClick={handleAddToCart}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPending
                ? "Adding..."
                : isAvailable
                ? "Add to Cart"
                : "Unavailable"}
            </span>
          </Button>

          <button
            type="button"
            onClick={handleWishlist}
            disabled={isPending}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "inline-flex min-h-[54px] w-14 shrink-0 items-center justify-center border transition-colors cursor-pointer",
              wishlisted
                ? "border-[#C92828] bg-[#C92828] text-white"
                : "border-white/30 bg-transparent text-white hover:border-white"
            )}
          >
            <Heart
              className={cn("h-5 w-5", wishlisted && "fill-current")}
              aria-hidden="true"
            />
          </button>
        </div>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-white bg-white px-6 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#080808] hover:bg-[#E5E5E5] transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Order via WhatsApp</span>
          </a>
        ) : (
          <p className="text-xs text-[#A3A3A3]">
            {isAvailable
              ? "WhatsApp ordering unavailable until official WhatsApp number is configured in Admin Settings."
              : "This variant is currently out of stock."}
          </p>
        )}
      </div>

      {/* Product Description */}
      <div className="border-t border-[#2A2A2A] pt-5">
        <h2 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-2.5">
          DESCRIPTION
        </h2>
        <p className="whitespace-pre-line text-sm text-[#D4D4D4] leading-relaxed">
          {product.description || "Independent streetwear release by BELOKIRI®."}
        </p>
      </div>
    </div>
  );
}
