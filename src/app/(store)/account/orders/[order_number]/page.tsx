import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { OrderDetailsView } from "@/components/checkout/OrderDetailsView";
import { Badge } from "@/components/ui/Badge";
import { requireAuthenticatedUser } from "@/services/auth.service";
import {
  getCommerceConfigs,
  getOrderDetailAuthorized,
} from "@/services/order.service";

export const metadata: Metadata = {
  title: "Order Detail",
};

async function AccountOrderDetailContent({
  params,
}: {
  params: Promise<{ order_number: string }>;
}) {
  await requireAuthenticatedUser("/account/login?next=/account/orders");
  const { order_number } = await params;

  const [details, configs] = await Promise.all([
    getOrderDetailAuthorized(order_number, null),
    getCommerceConfigs(),
  ]);

  if (!details) {
    notFound();
  }

  return (
    <OrderDetailsView
      details={details}
      paymentConfig={configs.payment}
      allowPaymentUpload
    />
  );
}

export default function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ order_number: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            CUSTOMER ORDER
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            ORDER DETAIL
          </h1>
        </div>
        <Link
          href="/account/orders"
          className="inline-flex min-h-[40px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
        >
          ALL ORDERS
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading order...
          </div>
        }
      >
        <AccountOrderDetailContent params={params} />
      </Suspense>
    </div>
  );
}
