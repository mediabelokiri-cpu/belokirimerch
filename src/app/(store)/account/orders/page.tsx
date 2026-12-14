import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getCustomerOrdersList } from "@/services/account.service";
import { requireAuthenticatedUser } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Order History",
};

async function AccountOrdersContent() {
  const ctx = await requireAuthenticatedUser("/account/login?next=/account/orders");
  const orders = await getCustomerOrdersList(ctx.userId);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            CUSTOMER ACCOUNT
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            ORDER HISTORY
          </h1>
        </div>
        <Link
          href="/account/profile"
          className="inline-flex min-h-[40px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
        >
          BACK TO PROFILE
        </Link>
      </div>

      {orders.length > 0 ? (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${encodeURIComponent(order.order_number)}`}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#2A2A2A] bg-[#121212] p-5 hover:border-white transition-colors"
            >
              <div>
                <p className="font-display text-2xl tracking-[0.06em] text-white">
                  {order.order_number}
                </p>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  {new Date(order.created_at).toLocaleString("en-US")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline">{order.status.replace(/_/g, " ")}</Badge>
                <span className="font-heading text-base font-bold text-white">
                  {formatCurrencyIDR(Number(order.grand_total))}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
            You have not placed any orders with this account yet.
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

export default function AccountOrdersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading order history...
          </div>
        }
      >
        <AccountOrdersContent />
      </Suspense>
    </div>
  );
}
