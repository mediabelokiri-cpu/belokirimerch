"use client";

import { useActionState, useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Tag } from "lucide-react";
import {
  submitCheckoutAction,
  validatePromoCodeAction,
  type ActionFeedback,
} from "@/app/actions/commerce";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { PaymentConfig } from "@/lib/payments";
import { formatCurrencyIDR } from "@/lib/utils/format";
import {
  calculateShippingCost,
  INDONESIA_PROVINCES,
  type ShippingConfig,
} from "@/lib/utils/shipping";
import type { CartSnapshot } from "@/services/cart.service";

interface CheckoutInitialPrefill {
  customerName?: string;
  customerWhatsapp?: string;
  customerEmail?: string;
  province?: string;
  city?: string;
  district?: string;
  fullAddress?: string;
  postalCode?: string;
}

interface CheckoutFormProps {
  cart: CartSnapshot;
  shippingConfig: ShippingConfig;
  paymentConfig: PaymentConfig;
  prefill?: CheckoutInitialPrefill;
}

const initialState: ActionFeedback = {};

export function CheckoutForm({
  cart,
  shippingConfig,
  paymentConfig,
  prefill,
}: CheckoutFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitCheckoutAction,
    initialState
  );

  const defaultCourier = shippingConfig.couriers[0] ?? {
    courier: "JNE",
    service: "REG",
    label: "JNE Regular",
    multiplier: 1,
  };

  const [province, setProvince] = useState(prefill?.province || "DKI Jakarta");
  const [selectedCourierKey, setSelectedCourierKey] = useState(
    `${defaultCourier.courier}::${defaultCourier.service}`
  );
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount: number;
    name?: string;
  } | null>(null);
  const [promoMessage, setPromoMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isCheckingPromo, startPromoTransition] = useTransition();

  const [courierName, serviceName] = selectedCourierKey.split("::");
  const discountTotal = appliedPromo?.discount ?? 0;
  const subtotalAfterDiscount = Math.max(0, cart.subtotal - discountTotal);
  const shippingCost = calculateShippingCost(
    shippingConfig,
    province,
    courierName ?? "",
    serviceName ?? "",
    subtotalAfterDiscount
  );
  const grandTotal = subtotalAfterDiscount + shippingCost;

  const handleApplyPromo = () => {
    setPromoMessage(null);
    const trimmed = promoCodeInput.trim();
    if (!trimmed) {
      setAppliedPromo(null);
      return;
    }

    startPromoTransition(async () => {
      const res = await validatePromoCodeAction(trimmed);
      if (!res.valid) {
        setAppliedPromo(null);
        setPromoMessage({
          type: "error",
          text: res.error ?? "Invalid promo code.",
        });
        return;
      }

      setAppliedPromo({
        code: trimmed.toUpperCase(),
        discount: res.discountAmount,
        name: res.promotionName,
      });
      setPromoMessage({
        type: "success",
        text: `Applied ${res.promotionName ?? trimmed.toUpperCase()} (-${formatCurrencyIDR(res.discountAmount)})`,
      });
    });
  };

  return (
    <form
      action={formAction}
      className="grid gap-8 lg:grid-cols-12 items-start"
      aria-label="Guest checkout form"
    >
      <input type="hidden" name="courier" value={courierName ?? ""} />
      <input type="hidden" name="service" value={serviceName ?? ""} />
      <input type="hidden" name="promoCode" value={appliedPromo?.code ?? ""} />

      {/* Left Column: Customer, Shipping & Payment */}
      <div className="lg:col-span-7 flex flex-col gap-8">
        {state.error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-[#C92828] bg-[#C92828]/15 p-4 text-sm text-white"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 text-[#FF6B6B] mt-0.5"
              aria-hidden="true"
            />
            <span>{state.error}</span>
          </div>
        ) : null}

        {/* Buyer Info */}
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-5">
            1. BUYER INFORMATION
          </h2>

          <div className="grid gap-4">
            <Input
              id="checkout-name"
              name="customerName"
              label="Full Name"
              type="text"
              autoComplete="name"
              defaultValue={prefill?.customerName}
              placeholder="Your full name"
              required
              error={state.fieldErrors?.customerName}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="checkout-whatsapp"
                name="customerWhatsapp"
                label="WhatsApp Number"
                type="tel"
                autoComplete="tel"
                defaultValue={prefill?.customerWhatsapp}
                placeholder="0812xxxxxxxx"
                required
                error={state.fieldErrors?.customerWhatsapp}
              />

              <Input
                id="checkout-email"
                name="customerEmail"
                label="Email (Optional)"
                type="email"
                autoComplete="email"
                spellCheck={false}
                defaultValue={prefill?.customerEmail}
                placeholder="you@example.com"
                error={state.fieldErrors?.customerEmail}
              />
            </div>
          </div>
        </section>

        {/* Shipping Address */}
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-5">
            2. SHIPPING ADDRESS
          </h2>

          <div className="grid gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-province"
                className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Province <span className="text-[#C92828]">*</span>
              </label>
              <select
                id="checkout-province"
                name="province"
                autoComplete="address-level1"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                required
                className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white focus:border-white"
              >
                {INDONESIA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="checkout-city"
                name="city"
                label="City / Regency"
                type="text"
                autoComplete="address-level2"
                defaultValue={prefill?.city}
                placeholder="e.g. Jakarta Selatan"
                required
                error={state.fieldErrors?.city}
              />

              <Input
                id="checkout-district"
                name="district"
                label="District (Kecamatan)"
                type="text"
                defaultValue={prefill?.district}
                placeholder="e.g. Kebayoran Baru"
                required
                error={state.fieldErrors?.district}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-address"
                className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Full Address <span className="text-[#C92828]">*</span>
              </label>
              <textarea
                id="checkout-address"
                name="fullAddress"
                autoComplete="street-address"
                defaultValue={prefill?.fullAddress}
                rows={3}
                required
                placeholder="Street name, building/house number, RT/RW, landmark"
                className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white placeholder:text-[#737373] focus:border-white"
              />
              {state.fieldErrors?.fullAddress ? (
                <p className="text-xs text-[#FF6B6B]">
                  {state.fieldErrors.fullAddress}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="checkout-postal"
                name="postalCode"
                label="Postal Code (Optional)"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                defaultValue={prefill?.postalCode}
                placeholder="12xxx"
                error={state.fieldErrors?.postalCode}
              />

              <Input
                id="checkout-notes"
                name="orderNotes"
                label="Order Notes (Optional)"
                type="text"
                placeholder="Delivery notes"
                error={state.fieldErrors?.orderNotes}
              />
            </div>
          </div>
        </section>

        {/* Courier & Payment */}
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-5">
            3. COURIER &amp; PAYMENT
          </h2>

          <div className="grid gap-6">
            <fieldset className="flex flex-col gap-2.5">
              <legend className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] mb-2">
                Shipping Service
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {shippingConfig.couriers.map((opt) => {
                  const key = `${opt.courier}::${opt.service}`;
                  const estCost = calculateShippingCost(
                    shippingConfig,
                    province,
                    opt.courier,
                    opt.service,
                    subtotalAfterDiscount
                  );
                  return (
                    <label
                      key={key}
                      className="flex items-center justify-between gap-3 border border-[#2A2A2A] bg-[#080808] p-3.5 cursor-pointer has-[:checked]:border-[#C92828]"
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="courierOption"
                          value={key}
                          checked={selectedCourierKey === key}
                          onChange={() => setSelectedCourierKey(key)}
                          className="accent-[#C92828]"
                        />
                        <span className="text-sm font-medium text-white">
                          {opt.label}
                        </span>
                      </span>
                      <span className="font-heading text-xs font-bold text-white">
                        {formatCurrencyIDR(estCost)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2.5">
              <legend className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] mb-2">
                Payment Method ({paymentConfig.active_provider.toUpperCase()})
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label className="flex items-center gap-3 border border-[#2A2A2A] bg-[#080808] p-3.5 cursor-pointer has-[:checked]:border-[#C92828]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    defaultChecked
                    className="accent-[#C92828]"
                  />
                  <span className="text-sm font-medium text-white">
                    Manual Bank Transfer
                  </span>
                </label>
                <label className="flex items-center gap-3 border border-[#2A2A2A] bg-[#080808] p-3.5 cursor-pointer has-[:checked]:border-[#C92828]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="qris"
                    className="accent-[#C92828]"
                  />
                  <span className="text-sm font-medium text-white">
                    QRIS Payment
                  </span>
                </label>
              </div>
              <p className="text-xs text-[#A3A3A3]">
                {paymentConfig.instructions}
              </p>
            </fieldset>
          </div>
        </section>
      </div>

      {/* Right Column: Promo & Summary */}
      <aside className="lg:col-span-5 border border-[#2A2A2A] bg-[#121212] p-6 sticky top-24">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-4">
          ORDER SUMMARY
        </h2>

        <ul className="mt-4 divide-y divide-[#2A2A2A]">
          {cart.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 py-3 text-sm"
            >
              <div>
                <p className="font-heading font-bold uppercase text-white">
                  {item.productName}
                </p>
                <p className="text-xs text-[#A3A3A3]">
                  {item.color} / {item.size} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-white">
                {formatCurrencyIDR(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        {/* Promo / Voucher Code */}
        <div className="mt-5 border-t border-[#2A2A2A] pt-5">
          <label
            htmlFor="promo-code-input"
            className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] mb-2"
          >
            <Tag className="h-3.5 w-3.5 text-[#C92828]" aria-hidden="true" />
            <span>Promo / Voucher Code</span>
          </label>
          <div className="flex gap-2">
            <input
              id="promo-code-input"
              type="text"
              value={promoCodeInput}
              onChange={(e) => setPromoCodeInput(e.target.value)}
              placeholder="Enter code"
              className="flex-1 border border-[#2A2A2A] bg-[#080808] px-3 py-2 text-base uppercase text-white placeholder:text-[#737373]"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCheckingPromo}
              onClick={handleApplyPromo}
            >
              {isCheckingPromo ? "Checking..." : "Apply"}
            </Button>
          </div>
          {promoMessage ? (
            <p
              className={
                promoMessage.type === "success"
                  ? "mt-2 flex items-center gap-1.5 text-xs text-[#22C55E]"
                  : "mt-2 text-xs text-[#FF6B6B]"
              }
            >
              {promoMessage.type === "success" ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : null}
              <span>{promoMessage.text}</span>
            </p>
          ) : null}
        </div>

        {/* Totals */}
        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#2A2A2A] pt-4 text-sm">
          <div className="flex justify-between text-[#D4D4D4]">
            <span>Subtotal</span>
            <span>{formatCurrencyIDR(cart.subtotal)}</span>
          </div>
          {discountTotal > 0 ? (
            <div className="flex justify-between text-[#22C55E]">
              <span>Promo Discount</span>
              <span>-{formatCurrencyIDR(discountTotal)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-[#D4D4D4]">
            <span>Shipping ({province})</span>
            <span>{formatCurrencyIDR(shippingCost)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-[#2A2A2A] pt-3">
            <span className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]">
              GRAND TOTAL
            </span>
            <span className="font-display text-3xl tracking-[0.04em] text-white">
              {formatCurrencyIDR(grandTotal)}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isPending}
          >
            {isPending
              ? "Creating Order..."
              : `Place Order (${formatCurrencyIDR(grandTotal)})`}
          </Button>
        </div>
      </aside>
    </form>
  );
}
