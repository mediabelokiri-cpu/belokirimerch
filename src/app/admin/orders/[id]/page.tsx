import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AdminOrderStatusForm,
  AdminShipmentForm,
} from "@/components/admin/AdminOrderForms";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminOrderDetail } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Order Detail",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const { id } = await params;
  const data = await getAdminOrderDetail(id);

  if (!data) {
    notFound();
  }

  const { order, items, payments, shipment, history, proofSignedUrl } = data;
  const latestPayment = payments[0] ?? null;

  return (
    <div className="max-w-6xl flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            ORDER DETAIL
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            {order.order_number}
          </h1>
        </div>
        <Link
          href="/admin/orders"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          ALL ORDERS
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Customer & Address */}
          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
              BUYER &amp; ADDRESS
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="font-semibold text-white">{order.customer_name}</p>
                <p className="text-[#D4D4D4]">{order.customer_whatsapp}</p>
                {order.customer_email ? (
                  <p className="text-[#A3A3A3]">{order.customer_email}</p>
                ) : null}
              </div>
              <div className="text-[#D4D4D4]">
                <p>
                  {order.full_address}, {order.district}, {order.city},{" "}
                  {order.province} {order.postal_code}
                </p>
                {order.order_notes ? (
                  <p className="mt-2 text-xs text-[#A3A3A3]">
                    Note: {order.order_notes}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          {/* Items Snapshot */}
          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
              ORDER ITEMS
            </h2>
            <ul className="divide-y divide-[#1F1F1F] text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-semibold text-white">
                      {item.product_name_snapshot}
                    </p>
                    <p className="text-xs text-[#A3A3A3]">
                      {item.sku_snapshot} ({item.color_snapshot} / {item.size_snapshot}) ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-white">
                    {formatCurrencyIDR(Number(item.line_total))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[#2A2A2A] pt-4 text-sm flex flex-col gap-1.5">
              <div className="flex justify-between text-[#D4D4D4]">
                <span>Subtotal</span>
                <span>{formatCurrencyIDR(Number(order.subtotal))}</span>
              </div>
              <div className="flex justify-between text-[#D4D4D4]">
                <span>Discount</span>
                <span>-{formatCurrencyIDR(Number(order.discount_total))}</span>
              </div>
              <div className="flex justify-between text-[#D4D4D4]">
                <span>Shipping</span>
                <span>{formatCurrencyIDR(Number(order.shipping_cost))}</span>
              </div>
              <div className="flex justify-between font-display text-2xl text-white pt-2 border-t border-[#2A2A2A]">
                <span>GRAND TOTAL</span>
                <span>{formatCurrencyIDR(Number(order.grand_total))}</span>
              </div>
            </div>
          </section>

          {/* Order History */}
          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
              STATUS HISTORY
            </h2>
            <ul className="flex flex-col gap-3 text-xs">
              {history.map((h) => (
                <li key={h.id} className="border-l-2 border-[#C92828] pl-3">
                  <p className="font-bold uppercase text-white">
                    {h.from_status ? `${h.from_status} → ` : ""}
                    {h.to_status}
                  </p>
                  {h.note ? <p className="text-[#A3A3A3]">{h.note}</p> : null}
                  <time className="text-[#737373]">
                    {new Date(h.created_at).toLocaleString("en-US")}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Payment Verification & Shipping */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
                PAYMENT &amp; STATUS
              </h2>
              <Badge variant="red">{order.status.replace(/_/g, " ")}</Badge>
            </div>

            {latestPayment ? (
              <div className="mb-4 text-xs text-[#D4D4D4]">
                <p>
                  Provider: <strong>{latestPayment.provider}</strong> (
                  {latestPayment.payment_method})
                </p>
                <p>Payment Status: {latestPayment.status}</p>
                {proofSignedUrl ? (
                  <div className="mt-3">
                    <p className="mb-1.5 font-heading uppercase tracking-[0.14em] text-[#A3A3A3]">
                      Uploaded Receipt:
                    </p>
                    <a
                      href={proofSignedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block border border-[#2A2A2A] bg-[#080808] p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={proofSignedUrl}
                        alt="Customer payment receipt"
                        className="max-h-64 w-full object-contain"
                      />
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            <AdminOrderStatusForm
              orderId={order.id}
              currentStatus={order.status}
            />
          </section>

          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white mb-2">
              SHIPPING &amp; RESI
            </h2>
            <AdminShipmentForm orderId={order.id} shipment={shipment} />
          </section>
        </div>
      </div>
    </div>
  );
}
