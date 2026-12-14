import { Suspense } from "react";
import type { Metadata } from "next";
import { CartInteractiveList } from "@/components/cart/CartInteractiveList";
import { Badge } from "@/components/ui/Badge";
import { getCartSnapshot } from "@/services/cart.service";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your BELOKIRI® shopping cart before checkout.",
};

async function CartContent() {
  const cart = await getCartSnapshot();
  return <CartInteractiveList cart={cart} />;
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          BAG
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          SHOPPING CART
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading cart...
          </div>
        }
      >
        <CartContent />
      </Suspense>
    </div>
  );
}
