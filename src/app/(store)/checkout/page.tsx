import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Badge } from "@/components/ui/Badge";
import { getCustomerAccountOverview } from "@/services/account.service";
import { getCurrentAuthContext } from "@/services/auth.service";
import { getCartSnapshot } from "@/services/cart.service";
import { getCommerceConfigs } from "@/services/order.service";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your BELOKIRI® order — Guest checkout available.",
};

async function CheckoutContent() {
  const [cart, configs, auth] = await Promise.all([
    getCartSnapshot(),
    getCommerceConfigs(),
    getCurrentAuthContext(),
  ]);

  if (cart.items.length === 0) {
    return (
      <div className="border border-[#2A2A2A] bg-[#121212] p-12 text-center">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white">
          NO ITEMS IN CART
        </h2>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Add products to your cart before proceeding to checkout.
        </p>
        <div className="mt-6">
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center bg-[#C92828] px-7 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            GO TO SHOP
          </Link>
        </div>
      </div>
    );
  }

  let prefill:
    | {
        customerName?: string;
        customerWhatsapp?: string;
        customerEmail?: string;
        province?: string;
        city?: string;
        district?: string;
        fullAddress?: string;
        postalCode?: string;
      }
    | undefined;

  if (auth) {
    const overview = await getCustomerAccountOverview(auth.userId);
    const defaultAddr = overview.addresses[0];
    prefill = {
      customerName: defaultAddr?.recipient_name || overview.profile?.full_name,
      customerWhatsapp:
        defaultAddr?.whatsapp_number || overview.profile?.phone || "",
      customerEmail: overview.profile?.email || auth.email,
      province: defaultAddr?.province,
      city: defaultAddr?.city,
      district: defaultAddr?.district,
      fullAddress: defaultAddr?.full_address,
      postalCode: defaultAddr?.postal_code,
    };
  }

  return (
    <CheckoutForm
      cart={cart}
      shippingConfig={configs.shipping}
      paymentConfig={configs.payment}
      prefill={prefill}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          GUEST CHECKOUT OPEN
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          CHECKOUT
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading checkout...
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
