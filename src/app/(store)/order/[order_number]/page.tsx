import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrderDetailsView } from "@/components/checkout/OrderDetailsView";
import { Badge } from "@/components/ui/Badge";
import {
  getCommerceConfigs,
  getOrderDetailAuthorized,
} from "@/services/order.service";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description: "View your BELOKIRI® order confirmation and payment instructions.",
};

async function OrderConfirmationContent({
  params,
  searchParams,
}: {
  params: Promise<{ order_number: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const [{ order_number }, { token }] = await Promise.all([params, searchParams]);
  const [details, configs] = await Promise.all([
    getOrderDetailAuthorized(order_number, token ?? null),
    getCommerceConfigs(),
  ]);

  if (!details) {
    return (
      <div className="border border-[#2A2A2A] bg-[#121212] p-10 text-center">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white">
          VERIFICATION REQUIRED
        </h2>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          To protect customer privacy, please verify your order using your Order Number
          and WhatsApp number or email.
        </p>
        <div className="mt-6">
          <Link
            href="/tracking"
            className="inline-flex min-h-[48px] items-center bg-[#C92828] px-7 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            GO TO ORDER TRACKING
          </Link>
        </div>
      </div>
    );
  }

  return (
    <OrderDetailsView
      details={details}
      paymentConfig={configs.payment}
      accessToken={token ?? null}
      allowPaymentUpload
    />
  );
}

export default function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ order_number: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          ORDER CONFIRMATION
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          ORDER DETAILS
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading order details...
          </div>
        }
      >
        <OrderConfirmationContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
