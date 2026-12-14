import crypto from "node:crypto";
import type { PaymentStatus } from "@/types/database";

export interface PaymentConfig {
  active_provider: "manual" | "midtrans" | "xendit";
  bank_accounts: Array<{
    bank_name: string;
    account_number: string;
    account_holder: string;
  }>;
  qris_image_url: string;
  instructions: string;
}

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  active_provider: "manual",
  bank_accounts: [
    {
      bank_name: "BCA (Configure in Admin Settings)",
      account_number: "Configure in Admin Settings",
      account_holder: "BELOKIRI",
    },
  ],
  qris_image_url: "",
  instructions:
    "Transfer the exact grand total and upload your payment receipt on the order page.",
};

export interface VerifiedWebhookEvent {
  provider: "midtrans" | "xendit";
  orderNumber: string;
  externalReference: string;
  status: PaymentStatus;
  amount: number;
  rawPayload: Record<string, unknown>;
}

/**
 * Server-side webhook verification adapter (PRD Section 8.4).
 * Never trust browser redirects as payment confirmation.
 */
export function verifyPaymentWebhook(
  providerHeader: string | null,
  headers: Headers,
  payload: Record<string, unknown>
): VerifiedWebhookEvent | null {
  if (providerHeader === "midtrans") {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) return null;

    const orderId = String(payload.order_id ?? "");
    const statusCode = String(payload.status_code ?? "");
    const grossAmount = String(payload.gross_amount ?? "");
    const signature = String(payload.signature_key ?? "");

    const expected = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest("hex");

    if (!signature || signature !== expected) {
      return null;
    }

    const txStatus = String(payload.transaction_status ?? "");
    const fraudStatus = String(payload.fraud_status ?? "accept");
    let mappedStatus: PaymentStatus = "pending";

    if (
      (txStatus === "capture" && fraudStatus === "accept") ||
      txStatus === "settlement"
    ) {
      mappedStatus = "paid";
    } else if (txStatus === "expire") {
      mappedStatus = "expired";
    } else if (txStatus === "cancel" || txStatus === "deny") {
      mappedStatus = "failed";
    } else if (txStatus === "refund" || txStatus === "partial_refund") {
      mappedStatus = "refunded";
    }

    return {
      provider: "midtrans",
      orderNumber: orderId,
      externalReference: String(payload.transaction_id ?? orderId),
      status: mappedStatus,
      amount: Number(grossAmount || 0),
      rawPayload: payload,
    };
  }

  if (providerHeader === "xendit") {
    const callbackToken = process.env.XENDIT_CALLBACK_TOKEN;
    const incomingToken = headers.get("x-callback-token");
    if (!callbackToken || !incomingToken || incomingToken !== callbackToken) {
      return null;
    }

    const externalId = String(payload.external_id ?? "");
    const xenditStatus = String(payload.status ?? "").toUpperCase();
    let mappedStatus: PaymentStatus = "pending";

    if (xenditStatus === "PAID" || xenditStatus === "SETTLED") {
      mappedStatus = "paid";
    } else if (xenditStatus === "EXPIRED") {
      mappedStatus = "expired";
    } else if (xenditStatus === "FAILED") {
      mappedStatus = "failed";
    }

    return {
      provider: "xendit",
      orderNumber: externalId,
      externalReference: String(payload.id ?? externalId),
      status: mappedStatus,
      amount: Number(payload.amount ?? 0),
      rawPayload: payload,
    };
  }

  return null;
}
