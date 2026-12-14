import type { Metadata } from "next";
import {
  TrackingLookupForm,
  type TrackingActionState,
} from "@/components/checkout/TrackingLookupForm";
import { Badge } from "@/components/ui/Badge";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { trackingLookupSchema } from "@/lib/validations/commerce";
import { lookupGuestOrderTracking } from "@/services/order.service";

export const metadata: Metadata = {
  title: "Order Tracking",
  description: "Track your BELOKIRI® order and shipment status securely.",
};

async function trackOrderAction(
  _prevState: TrackingActionState,
  formData: FormData
): Promise<TrackingActionState> {
  "use server";

  const parsed = trackingLookupSchema.safeParse({
    orderNumber: formData.get("orderNumber"),
    contact: formData.get("contact"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Enter both your Order Number and WhatsApp/Email.",
    };
  }

  const rl = checkRateLimit(
    `tracking:${parsed.data.orderNumber.toUpperCase()}`,
    12,
    60_000
  );
  if (!rl.allowed) {
    return {
      error: `Too many lookup attempts. Please try again in ${rl.retryAfterSec}s.`,
    };
  }

  const details = await lookupGuestOrderTracking(
    parsed.data.orderNumber,
    parsed.data.contact
  );

  if (!details) {
    return {
      error:
        "No matching order found. Verify your Order Number and the WhatsApp number or email used at checkout.",
    };
  }

  return { details };
}

export default function TrackingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          GUEST &amp; CUSTOMER TRACKING
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          ORDER TRACKING
        </h1>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Enter your Order Number together with the WhatsApp number or email used during checkout.
        </p>
      </div>

      <TrackingLookupForm action={trackOrderAction} />
    </div>
  );
}
