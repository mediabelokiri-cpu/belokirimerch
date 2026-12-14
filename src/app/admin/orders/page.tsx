import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminOrdersList } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Orders",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const params = await searchParams;
  const orders = await getAdminOrdersList({
    q: params.q,
    status: params.status,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          ORDER MANAGEMENT
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          ORDERS ({orders.length})
        </h1>
      </div>

      <search className="border border-[#2A2A2A] bg-[#121212] p-4">
        <form action="/admin/orders" method="GET" className="grid gap-3 sm:grid-cols-4 items-end">
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="admin-orders-q"
              className="font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]"
            >
              Search Order # / Name / WhatsApp
            </label>
            <input
              id="admin-orders-q"
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              placeholder="BLK-... or customer name"
              className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-2.5 text-base text-white"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-orders-status"
              className="font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]"
            >
              Status
            </label>
            <select
              id="admin-orders-status"
              name="status"
              defaultValue={params.status ?? ""}
              className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-base text-white"
            >
              <option value="">All Statuses</option>
              <option value="pending_payment">Pending Payment</option>
              <option value="payment_review">Payment Review</option>
              <option value="paid">Paid</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[48px] flex-1 bg-[#C92828] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#A81F1F] cursor-pointer"
            >
              FILTER
            </button>
            <Link
              href="/admin/orders"
              className="inline-flex min-h-[48px] items-center border border-[#2A2A2A] px-3 font-heading text-xs font-bold uppercase text-[#D4D4D4]"
            >
              RESET
            </Link>
          </div>
        </form>
      </search>

      {orders.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Orders list table"
          className="overflow-x-auto border border-[#2A2A2A] bg-[#121212] p-4"
        >
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-3 pr-4">Order #</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Destination</th>
                <th className="py-3 pr-4">Grand Total</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#1A1A1A]">
                  <td className="py-3 pr-4 font-heading font-bold text-white">
                    {order.order_number}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="text-white">{order.customer_name}</p>
                    <p className="text-xs text-[#A3A3A3]">{order.customer_whatsapp}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#D4D4D4]">
                    {order.city}, {order.province}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-white">
                    {formatCurrencyIDR(Number(order.grand_total))}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        order.status === "payment_review" ||
                        order.status === "pending_payment"
                          ? "red"
                          : "outline"
                      }
                    >
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828] hover:underline"
                    >
                      MANAGE
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No orders found.</p>
        </div>
      )}
    </div>
  );
}
