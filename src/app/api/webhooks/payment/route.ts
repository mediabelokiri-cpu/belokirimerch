import { NextResponse, type NextRequest } from "next/server";
import { verifyPaymentWebhook } from "@/lib/payments";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { applyVerifiedPaymentWebhook } from "@/services/order.service";

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`webhook:${clientIp}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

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
