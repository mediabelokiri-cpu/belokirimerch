"use client";

import { useActionState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { OrderDetailsView } from "@/components/checkout/OrderDetailsView";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { OrderFullDetails } from "@/services/order.service";

export interface TrackingActionState {
  error?: string;
  details?: OrderFullDetails | null;
}

const initialState: TrackingActionState = {};

export function TrackingLookupForm({
  action,
}: {
  action: (
    prevState: TrackingActionState,
    formData: FormData
  ) => Promise<TrackingActionState>;
}) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <div className="flex flex-col gap-10">
      <form
        action={formAction}
        className="border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8 grid gap-5 sm:grid-cols-2 items-end"
        aria-label="Track your order"
      >
        <Input
          id="tracking-order-number"
          name="orderNumber"
          label="Order Number"
          type="text"
          placeholder="e.g. BLK-20261214-A1B2C3"
          required
        />

        <Input
          id="tracking-contact"
          name="contact"
          label="WhatsApp Number or Email"
          type="text"
          placeholder="Phone or email used at checkout"
          required
        />

        <div className="sm:col-span-2">
          {state.error ? (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3.5 text-sm text-white"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B]" aria-hidden="true" />
              <span>{state.error}</span>
            </div>
          ) : null}

          <Button type="submit" variant="primary" size="lg" disabled={isPending}>
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{isPending ? "Searching..." : "Track Order"}</span>
          </Button>
        </div>
      </form>

      {state.details ? <OrderDetailsView details={state.details} /> : null}
    </div>
  );
}
