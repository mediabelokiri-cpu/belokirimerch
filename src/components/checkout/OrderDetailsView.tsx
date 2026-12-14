import Image from "next/image";
import { PaymentProofUploadForm } from "@/components/checkout/PaymentProofUploadForm";
import { Badge } from "@/components/ui/Badge";
import type { PaymentConfig } from "@/lib/payments";
import { formatCurrencyIDR } from "@/lib/utils/format";
import type { OrderFullDetails } from "@/services/order.service";

interface OrderDetailsViewProps {
  details: OrderFullDetails;
  paymentConfig?: PaymentConfig;
  accessToken?: string | null;
  allowPaymentUpload?: boolean;
}

export function OrderDetailsView({
  details,
  paymentConfig,
  accessToken,
  allowPaymentUpload = false,
}: OrderDetailsViewProps) {
  const { order, items, payments, shipment, history } = details;
  const latestPayment = payments[0] ?? null;
  const canUploadProof =
    allowPaymentUpload &&
    (order.status === "pending_payment" || order.status === "payment_review");

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-7 flex flex-col gap-6">
        {/* Status Header */}
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2A2A] pb-4">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
                ORDER NUMBER
              </p>
              <h2 className="mt-1 font-display text-4xl tracking-[0.06em] text-white">
                {order.order_number}
              </h2>
            </div>
            <Badge
              variant={
                order.status === "paid" || order.status === "completed"
                  ? "white"
                  : order.status === "cancelled" || order.status === "refunded"
                  ? "muted"
                  : "red"
              }
            >
              {order.status.replace(/_/g, " ")}
            </Badge>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="font-heading text-[11px] uppercase tracking-[0.16em] text-[#A3A3A3]">
                RECIPIENT
              </p>
              <p className="mt-1 font-semibold text-white">{order.customer_name}</p>
              <p className="text-[#D4D4D4]">{order.customer_whatsapp}</p>
              {order.customer_email ? (
                <p className="text-[#A3A3A3]">{order.customer_email}</p>
              ) : null}
            </div>

            <div>
              <p className="font-heading text-[11px] uppercase tracking-[0.16em] text-[#A3A3A3]">
                SHIPPING ADDRESS
              </p>
              <p className="mt-1 text-[#D4D4D4]">
                {order.full_address}, {order.district}, {order.city},{" "}
                {order.province} {order.postal_code}
              </p>
            </div>
          </div>
        </section>

        {/* Items Snapshot */}
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h3 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
            ITEMS
          </h3>
          <ul className="divide-y divide-[#2A2A2A]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-heading font-bold uppercase text-white">
                    {item.product_name_snapshot}
                  </p>
                  <p className="text-xs text-[#A3A3A3]">
                    {item.color_snapshot} / {item.size_snapshot} — SKU{" "}
                    {item.sku_snapshot} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-white">
                  {formatCurrencyIDR(Number(item.line_total))}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#2A2A2A] pt-4 text-sm">
            <div className="flex justify-between text-[#D4D4D4]">
              <span>Subtotal</span>
              <span>{formatCurrencyIDR(Number(order.subtotal))}</span>
            </div>
            {Number(order.discount_total) > 0 ? (
              <div className="flex justify-between text-[#22C55E]">
                <span>Discount</span>
                <span>-{formatCurrencyIDR(Number(order.discount_total))}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-[#D4D4D4]">
              <span>Shipping</span>
              <span>{formatCurrencyIDR(Number(order.shipping_cost))}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-[#2A2A2A] pt-3">
              <span className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
                GRAND TOTAL
              </span>
              <span className="font-display text-3xl text-white">
                {formatCurrencyIDR(Number(order.grand_total))}
              </span>
            </div>
          </div>
        </section>

        {/* Status History */}
        {history.length > 0 ? (
          <section className="border border-[#2A2A2A] bg-[#121212] p-6">
            <h3 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
              STATUS TIMELINE
            </h3>
            <ul className="flex flex-col gap-3">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-[#C92828] pl-3 text-xs"
                >
                  <div>
                    <p className="font-heading font-bold uppercase tracking-[0.14em] text-white">
                      {entry.to_status.replace(/_/g, " ")}
                    </p>
                    {entry.note ? (
                      <p className="text-[#A3A3A3]">{entry.note}</p>
                    ) : null}
                  </div>
                  <time dateTime={entry.created_at} className="text-[#A3A3A3]">
                    {new Date(entry.created_at).toLocaleString("en-US")}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Right Column: Payment & Shipping */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
            <h3 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
              PAYMENT
            </h3>
            <Badge variant="outline">
              {latestPayment?.status ?? "pending"}
            </Badge>
          </div>

          <p className="text-sm text-[#D4D4D4] mb-4">
            Method:{" "}
            <span className="font-semibold uppercase text-white">
              {latestPayment?.payment_method.replace(/_/g, " ") ?? "Bank Transfer"}
            </span>
          </p>

          {canUploadProof && paymentConfig ? (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-[#A3A3A3]">
                {paymentConfig.instructions}
              </p>

              {paymentConfig.bank_accounts.map((bank, idx) => (
                <div
                  key={`${bank.bank_name}-${idx}`}
                  className="border border-[#2A2A2A] bg-[#080808] p-3.5 text-xs"
                >
                  <p className="font-heading font-bold uppercase tracking-[0.14em] text-[#C92828]">
                    {bank.bank_name}
                  </p>
                  <p className="mt-1 text-base font-bold text-white">
                    {bank.account_number}
                  </p>
                  <p className="text-[#A3A3A3]">a.n. {bank.account_holder}</p>
                </div>
              ))}

              {paymentConfig.qris_image_url ? (
                <div className="relative aspect-square w-48 border border-[#2A2A2A] bg-white p-2">
                  <Image
                    src={paymentConfig.qris_image_url}
                    alt="BELOKIRI QRIS Payment Code"
                    fill
                    sizes="192px"
                    className="object-contain"
                  />
                </div>
              ) : null}

              <PaymentProofUploadForm
                orderNumber={order.order_number}
                accessToken={accessToken}
                hasExistingProof={Boolean(latestPayment?.proof_image_url)}
              />
            </div>
          ) : latestPayment?.proof_image_url ? (
            <p className="text-xs text-[#22C55E]">
              Payment receipt submitted and recorded.
            </p>
          ) : null}
        </section>

        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3 mb-4">
            <h3 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
              SHIPPING
            </h3>
            <Badge variant="outline">{shipment?.status ?? "pending"}</Badge>
          </div>

          <div className="flex flex-col gap-2 text-sm text-[#D4D4D4]">
            <p>
              Courier:{" "}
              <span className="font-semibold text-white">
                {shipment?.courier || "-"} {shipment?.service || ""}
              </span>
            </p>
            <p>
              Tracking Number (Resi):{" "}
              <span className="font-semibold text-white">
                {shipment?.tracking_number || "Pending dispatch"}
              </span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
