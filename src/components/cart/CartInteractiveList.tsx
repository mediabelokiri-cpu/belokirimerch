"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import {
  removeCartItemAction,
  updateCartQuantityAction,
} from "@/app/actions/commerce";
import { formatCurrencyIDR } from "@/lib/utils/format";
import type { CartSnapshot } from "@/services/cart.service";

export function CartInteractiveList({ cart }: { cart: CartSnapshot }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleQty = (itemId: string, nextQty: number) => {
    setError(null);
    startTransition(async () => {
      const res = await updateCartQuantityAction(itemId, nextQty);
      if (!res.ok && res.error) {
        setError(res.error);
      }
    });
  };

  const handleRemove = (itemId: string) => {
    setError(null);
    startTransition(async () => {
      await removeCartItemAction(itemId);
    });
  };

  if (cart.items.length === 0) {
    return (
      <div className="border border-[#2A2A2A] bg-[#121212] p-12 text-center">
        <h2 className="font-display text-4xl tracking-[0.06em] uppercase text-white">
          YOUR CART IS EMPTY
        </h2>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Add items from the shop to start your order.
        </p>
        <div className="mt-7">
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center gap-2 bg-[#C92828] px-7 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            <span>CONTINUE SHOPPING</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 flex flex-col gap-4">
        {error ? (
          <div
            role="alert"
            className="border border-[#C92828] bg-[#C92828]/15 p-3.5 text-sm text-white"
          >
            {error}
          </div>
        ) : null}

        {cart.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row gap-4 border border-[#2A2A2A] bg-[#121212] p-4 sm:p-5"
          >
            <Link
              href={`/product/${item.productSlug}`}
              className="relative h-28 w-24 shrink-0 overflow-hidden border border-[#2A2A2A] bg-white"
            >
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : null}
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="font-display text-2xl tracking-[0.04em] uppercase text-white hover:text-[#C92828]"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                    {item.color} / {item.size} — SKU {item.sku}
                  </p>
                </div>

                <p className="font-heading text-lg font-bold text-white">
                  {formatCurrencyIDR(item.lineTotal)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2A] pt-3">
                <div className="inline-flex items-center border border-[#2A2A2A] bg-[#080808]">
                  <button
                    type="button"
                    aria-label={`Decrease quantity for ${item.productName}`}
                    disabled={isPending}
                    onClick={() => handleQty(item.id, item.quantity - 1)}
                    className="inline-flex h-10 w-10 items-center justify-center text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-[40px] text-center font-heading text-sm font-bold text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity for ${item.productName}`}
                    disabled={isPending || item.quantity >= item.availableStock}
                    onClick={() => handleQty(item.id, item.quantity + 1)}
                    className="inline-flex h-10 w-10 items-center justify-center text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleRemove(item.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 px-3 font-heading text-xs font-bold uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#C92828] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>REMOVE</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Sidebar */}
      <aside className="lg:col-span-4 border border-[#2A2A2A] bg-[#121212] p-6">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-4">
          ORDER SUMMARY
        </h2>

        <div className="mt-5 flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between text-[#D4D4D4]">
            <span>Items ({cart.itemCount})</span>
            <span className="font-semibold text-white">
              {formatCurrencyIDR(cart.subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#A3A3A3]">
            <span>Promo &amp; Shipping</span>
            <span>Calculated at checkout</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#2A2A2A] pt-4">
          <span className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
            ESTIMATED SUBTOTAL
          </span>
          <span className="font-display text-3xl tracking-[0.04em] text-white">
            {formatCurrencyIDR(cart.subtotal)}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/checkout"
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            <span>PROCEED TO CHECKOUT</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/shop"
            className="inline-flex min-h-[44px] w-full items-center justify-center border border-white/30 px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808]"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </aside>
    </div>
  );
}
