"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Upload } from "lucide-react";
import {
  uploadPaymentProofAction,
  type ActionFeedback,
} from "@/app/actions/commerce";
import { Button } from "@/components/ui/Button";

const initialState: ActionFeedback = {};

export function PaymentProofUploadForm({
  orderNumber,
  accessToken,
  hasExistingProof,
}: {
  orderNumber: string;
  accessToken?: string | null;
  hasExistingProof: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    uploadPaymentProofAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 border-t border-[#2A2A2A] pt-5"
      aria-label="Upload payment proof"
    >
      <input type="hidden" name="orderNumber" value={orderNumber} />
      {accessToken ? (
        <input type="hidden" name="accessToken" value={accessToken} />
      ) : null}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B]" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="proof-file"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-white"
        >
          {hasExistingProof
            ? "Replace Payment Receipt (JPG / PNG / WEBP, max 5MB)"
            : "Upload Payment Receipt (JPG / PNG / WEBP, max 5MB)"}
        </label>
        <input
          id="proof-file"
          name="proofFile"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4] file:mr-3 file:border-0 file:bg-white file:px-3 file:py-1.5 file:font-heading file:text-xs file:font-bold file:uppercase file:text-[#080808]"
        />
      </div>

      <Button type="submit" variant="primary" size="md" disabled={isPending}>
        <Upload className="h-4 w-4" aria-hidden="true" />
        <span>{isPending ? "Uploading Receipt..." : "Submit Payment Receipt"}</span>
      </Button>
    </form>
  );
}
