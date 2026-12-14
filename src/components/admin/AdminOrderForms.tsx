"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  updateOrderStatusAction,
  updateShipmentAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { OrderStatus, Shipment } from "@/types/database";

const initialState: AdminActionState = {};

export function AdminOrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [state, formAction, isPending] = useActionState(
    updateOrderStatusAction,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-4 border-t border-[#2A2A2A] pt-4">
      <input type="hidden" name="orderId" value={orderId} />

      {state.error ? (
        <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
          <AlertCircle className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      {state.success ? (
        <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
          <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="order-status-select"
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Order Status
        </label>
        <select
          id="order-status-select"
          name="status"
          defaultValue={currentStatus}
          className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
        >
          <option value="pending_payment">Pending Payment</option>
          <option value="payment_review">Payment Review</option>
          <option value="paid">Paid (Verify Payment)</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled (Restores Stock)</option>
          <option value="refunded">Refunded (Restores Stock)</option>
        </select>
      </div>

      <Input
        id="order-status-note"
        name="note"
        label="Status Note (Optional)"
        placeholder="e.g. Manual BCA transfer verified"
      />

      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? "Updating..." : "Update Order Status"}
      </Button>
    </form>
  );
}

export function AdminShipmentForm({
  orderId,
  shipment,
}: {
  orderId: string;
  shipment: Shipment | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateShipmentAction,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-4 border-t border-[#2A2A2A] pt-4">
      <input type="hidden" name="orderId" value={orderId} />

      {state.error ? (
        <div role="alert" className="border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
          {state.error}
        </div>
      ) : null}
      {state.success ? (
        <div role="status" className="border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
          {state.success}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          id="ship-courier"
          name="courier"
          label="Courier"
          defaultValue={shipment?.courier ?? ""}
          placeholder="JNE / J&T"
        />
        <Input
          id="ship-service"
          name="service"
          label="Service"
          defaultValue={shipment?.service ?? ""}
          placeholder="REG / YES / EZ"
        />
      </div>

      <Input
        id="ship-tracking"
        name="trackingNumber"
        label="Tracking Number (No. Resi)"
        defaultValue={shipment?.tracking_number ?? ""}
        placeholder="Enter resi number"
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="ship-status"
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Shipping Status
        </label>
        <select
          id="ship-status"
          name="status"
          defaultValue={shipment?.status ?? "pending"}
          className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
        >
          <option value="pending">Pending</option>
          <option value="packed">Packed</option>
          <option value="shipped">Shipped</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      <Button type="submit" variant="secondary" disabled={isPending}>
        {isPending ? "Saving..." : "Save Shipping Details"}
      </Button>
    </form>
  );
}
