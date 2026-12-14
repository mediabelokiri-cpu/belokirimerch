import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminOverviewStats } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Overview",
};

export default async function AdminOverviewPage() {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  if (ctx.role === "EDITOR") {
    return (
      <div className="max-w-4xl">
        <Badge variant="red" className="mb-3">
          EDITOR WORKSPACE
        </Badge>
        <h1 className="font-display text-5xl tracking-[0.05em] uppercase text-white">
          BELOKIRI® EDITORIAL STUDIO
        </h1>
        <p className="mt-3 text-sm text-[#D4D4D4]">
          Signed in as {ctx.email} (EDITOR). Manage Journal articles, Lookbooks, and
          Community moderation from Content CMS.
        </p>
        <div className="mt-6">
          <Link
            href="/admin/content"
            className="inline-flex min-h-[48px] items-center gap-2 bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white"
          >
            <span>OPEN CONTENT CMS</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const stats = await getAdminOverviewStats();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            DASHBOARD OVERVIEW
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            COMMAND CENTER
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="inline-flex min-h-[42px] items-center bg-[#C92828] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#A81F1F]"
          >
            + NEW PRODUCT
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex min-h-[42px] items-center border border-white/30 px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
          >
            ALL ORDERS
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-[#2A2A2A] bg-[#121212] p-5">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
            TOTAL SALES
          </p>
          <p className="mt-2 font-display text-3xl text-white">
            {formatCurrencyIDR(stats.totalSales)}
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-5">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
            TOTAL ORDERS
          </p>
          <p className="mt-2 font-display text-3xl text-white">
            {stats.totalOrders}
          </p>
        </div>

        <div className="border border-[#C92828]/50 bg-[#121212] p-5">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
            PENDING ORDERS
          </p>
          <p className="mt-2 font-display text-3xl text-white">
            {stats.pendingOrders}
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-5">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
            TOTAL PRODUCTS
          </p>
          <p className="mt-2 font-display text-3xl text-white">
            {stats.totalProducts}
          </p>
        </div>
      </div>

      {/* Sales Overview & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
            SALES OVERVIEW (RECENT PAID DAYS)
          </h2>

          {stats.dailySales.length > 0 ? (
            <div className="flex flex-col gap-3">
              {stats.dailySales.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between gap-4 border-b border-[#1F1F1F] pb-2 text-sm"
                >
                  <span className="font-heading uppercase tracking-[0.14em] text-[#D4D4D4]">
                    {day.date} ({day.count} order{day.count > 1 ? "s" : ""})
                  </span>
                  <span className="font-semibold text-white">
                    {formatCurrencyIDR(day.total)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#A3A3A3]">
              No paid sales recorded yet.
            </p>
          )}
        </section>

        <section className="lg:col-span-5 border border-[#2A2A2A] bg-[#121212] p-6">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
              LOW STOCK ALERTS
            </h2>
            <AlertTriangle className="h-4 w-4 text-[#C92828]" aria-hidden="true" />
          </div>

          {stats.lowStockVariants.length > 0 ? (
            <ul className="flex flex-col gap-2.5 text-xs">
              {stats.lowStockVariants.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between gap-2 border-b border-[#1F1F1F] pb-2"
                >
                  <div>
                    <Link
                      href={`/admin/products/${v.product_id}`}
                      className="font-semibold text-white hover:text-[#C92828]"
                    >
                      {v.product_name}
                    </Link>
                    <p className="text-[#A3A3A3]">
                      {v.sku} ({v.color} / {v.size})
                    </p>
                  </div>
                  <Badge variant={v.stock_quantity === 0 ? "red" : "outline"}>
                    {v.stock_quantity} left
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#A3A3A3]">
              All active variants have sufficient stock (&gt; 5).
            </p>
          )}
        </section>
      </div>

      {/* Recent Orders */}
      <section className="border border-[#2A2A2A] bg-[#121212] p-6">
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
            RECENT ORDERS
          </h2>
          <Link
            href="/admin/orders"
            className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828] hover:underline"
          >
            VIEW ALL
          </Link>
        </div>

        {stats.recentOrders.length > 0 ? (
          <div
            tabIndex={0}
            role="region"
            aria-label="Recent orders table"
            className="overflow-x-auto"
          >
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#1A1A1A]">
                    <td className="py-3 pr-4 font-heading font-bold">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-white hover:text-[#C92828]"
                      >
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-[#D4D4D4]">
                      {order.customer_name}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">
                        {order.status.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-white">
                      {formatCurrencyIDR(Number(order.grand_total))}
                    </td>
                    <td className="py-3 text-xs text-[#A3A3A3]">
                      {new Date(order.created_at).toLocaleDateString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#A3A3A3]">No orders placed yet.</p>
        )}
      </section>
    </div>
  );
}
