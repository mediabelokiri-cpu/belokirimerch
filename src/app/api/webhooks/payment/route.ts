import { NextResponse, type NextRequest } from "next/server";
import { verifyPaymentWebhook } from "@/lib/payments";
import { applyVerifiedPaymentWebhook } from "@/services/order.service";

export async function POST(request: NextRequest) {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const provider =
    request.nextUrl.searchParams.get("provider") ||
    request.headers.get("x-payment-provider");

  const verified = verifyPaymentWebhook(provider, request.headers, payload);
  if (!verified) {
    return NextResponse.json(
      { error: "Invalid or unconfigured payment webhook signature." },
      { status: 401 }
    );
  }

  const result = await applyVerifiedPaymentWebhook(verified);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  return NextResponse.json({ ok: true, orderNumber: verified.orderNumber });
}
