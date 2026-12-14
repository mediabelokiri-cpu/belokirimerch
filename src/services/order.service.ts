import "server-only";
import crypto from "node:crypto";
import { isSupabaseConfigured } from "@/config/env";
import {
  DEFAULT_PAYMENT_CONFIG,
  type PaymentConfig,
  type VerifiedWebhookEvent,
} from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  calculateShippingCost,
  DEFAULT_SHIPPING_CONFIG,
  type ShippingConfig,
} from "@/lib/utils/shipping";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import type { GuestCheckoutInput } from "@/lib/validations/commerce";
import { clearCartById, getCartSnapshot } from "@/services/cart.service";
import { getSiteSettingValue } from "@/services/public-storefront.service";
import type {
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  Payment,
  Promotion,
  Shipment,
} from "@/types/database";

export interface OrderFullDetails {
  order: Order;
  items: OrderItem[];
  payments: Payment[];
  shipment: Shipment | null;
  history: OrderStatusHistory[];
}

function hashAccessToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `BLK-${y}${m}${d}-${rand}`;
}

export async function getCommerceConfigs(): Promise<{
  shipping: ShippingConfig;
  payment: PaymentConfig;
}> {
  const [shipping, payment] = await Promise.all([
    getSiteSettingValue<ShippingConfig & Record<string, unknown>>(
      "shipping_config",
      DEFAULT_SHIPPING_CONFIG as ShippingConfig & Record<string, unknown>
    ),
    getSiteSettingValue<PaymentConfig & Record<string, unknown>>(
      "payment_config",
      DEFAULT_PAYMENT_CONFIG as PaymentConfig & Record<string, unknown>
    ),
  ]);

  return { shipping, payment };
}

export async function validatePromoCodeServer(
  code: string | undefined,
  subtotal: number
): Promise<{
  valid: boolean;
  discountAmount: number;
  promotionName?: string;
  error?: string;
}> {
  const trimmed = code?.trim().toUpperCase();
  if (!trimmed) {
    return { valid: true, discountAmount: 0 };
  }

  if (!isSupabaseConfigured()) {
    return { valid: false, discountAmount: 0, error: "Database not configured." };
  }

  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("promotions")
    .select("*")
    .ilike("code", trimmed)
    .eq("is_active", true)
    .maybeSingle();

  if (!data) {
    return { valid: false, discountAmount: 0, error: "Invalid or inactive promo code." };
  }

  const promo = data as Promotion;
  const now = Date.now();
  if (promo.starts_at && new Date(promo.starts_at).getTime() > now) {
    return { valid: false, discountAmount: 0, error: "Promo code is not active yet." };
  }
  if (promo.ends_at && new Date(promo.ends_at).getTime() < now) {
    return { valid: false, discountAmount: 0, error: "Promo code has expired." };
  }
  if (subtotal < Number(promo.min_purchase)) {
    return {
      valid: false,
      discountAmount: 0,
      error: `Minimum purchase of Rp ${Number(promo.min_purchase).toLocaleString("id-ID")} required.`,
    };
  }

  const rawDiscount =
    promo.discount_type === "percentage"
      ? (subtotal * Number(promo.discount_value)) / 100
      : Number(promo.discount_value);

  const discountAmount = Math.min(subtotal, Math.max(0, Math.round(rawDiscount)));

  return {
    valid: true,
    discountAmount,
    promotionName: promo.name,
  };
}

export async function createOrderFromCart(
  input: GuestCheckoutInput
): Promise<{ ok: true; orderNumber: string; accessToken: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const cart = await getCartSnapshot();
  if (!cart.cartId || cart.items.length === 0) {
    return { ok: false, error: "Your shopping cart is empty." };
  }

  // Validate promo code server-side
  const promoResult = await validatePromoCodeServer(input.promoCode, cart.subtotal);
  if (!promoResult.valid) {
    return { ok: false, error: promoResult.error ?? "Invalid promo code." };
  }

  const { shipping, payment } = await getCommerceConfigs();
  const subtotalAfterDiscount = Math.max(0, cart.subtotal - promoResult.discountAmount);
  const shippingCost = calculateShippingCost(
    shipping,
    input.province,
    input.courier,
    input.service,
    subtotalAfterDiscount
  );

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const orderNumber = generateOrderNumber();
  const accessToken = crypto.randomBytes(24).toString("hex");
  const accessTokenHash = hashAccessToken(accessToken);

  const rpcItems = cart.items.map((item) => ({
    variant_id: item.variantId,
    quantity: item.quantity,
  }));

  const admin = createSupabaseAdminClient();
  const { error } = await admin.rpc("create_order_with_stock_lock", {
    p_order_number: orderNumber,
    p_user_id: user?.id ?? null,
    p_access_token_hash: accessTokenHash,
    p_customer_name: input.customerName,
    p_customer_whatsapp: input.customerWhatsapp,
    p_customer_email: input.customerEmail || null,
    p_province: input.province,
    p_city: input.city,
    p_district: input.district,
    p_full_address: input.fullAddress,
    p_postal_code: input.postalCode || "",
    p_order_notes: input.orderNotes || null,
    p_shipping_cost: shippingCost,
    p_discount_total: promoResult.discountAmount,
    p_courier: input.courier,
    p_service: input.service,
    p_payment_provider: payment.active_provider,
    p_payment_method: input.paymentMethod,
    p_source: "website",
    p_items: rpcItems,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  await clearCartById(cart.cartId);

  return { ok: true, orderNumber, accessToken };
}

async function fetchOrderRelations(order: Order): Promise<OrderFullDetails> {
  const admin = createSupabaseAdminClient();
  const [{ data: items }, { data: payments }, { data: shipment }, { data: history }] =
    await Promise.all([
      admin.from("order_items").select("*").eq("order_id", order.id),
      admin
        .from("payments")
        .select("*")
        .eq("order_id", order.id)
        .order("created_at", { ascending: false }),
      admin.from("shipments").select("*").eq("order_id", order.id).maybeSingle(),
      admin
        .from("order_status_history")
        .select("*")
        .eq("order_id", order.id)
        .order("created_at", { ascending: false }),
    ]);

  return {
    order,
    items: (items ?? []) as OrderItem[],
    payments: (payments ?? []) as Payment[],
    shipment: (shipment as Shipment | null) ?? null,
    history: (history ?? []) as OrderStatusHistory[],
  };
}

export async function getOrderDetailAuthorized(
  orderNumber: string,
  accessToken?: string | null
): Promise<OrderFullDetails | null> {
  if (!isSupabaseConfigured()) return null;

  const admin = createSupabaseAdminClient();
  const { data: orderData } = await admin
    .from("orders")
    .select("*")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (!orderData) return null;
  const order = orderData as Order;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const matchesUser = Boolean(user && order.user_id && user.id === order.user_id);
  const matchesToken = Boolean(
    accessToken &&
      order.access_token_hash &&
      hashAccessToken(accessToken) === order.access_token_hash
  );

  if (!matchesUser && !matchesToken) {
    return null;
  }

  return fetchOrderRelations(order);
}

export async function lookupGuestOrderTracking(
  orderNumber: string,
  contact: string
): Promise<OrderFullDetails | null> {
  if (!isSupabaseConfigured()) return null;

  const admin = createSupabaseAdminClient();
  const { data: orderData } = await admin
    .from("orders")
    .select("*")
    .ilike("order_number", orderNumber.trim())
    .maybeSingle();

  if (!orderData) return null;
  const order = orderData as Order;

  const normalizedInput = contact.trim().toLowerCase();
  const emailMatches = Boolean(
    order.customer_email &&
      order.customer_email.trim().toLowerCase() === normalizedInput
  );

  const inputWa = normalizeWhatsAppNumber(contact);
  const orderWa = normalizeWhatsAppNumber(order.customer_whatsapp);
  const waMatches = Boolean(inputWa && orderWa && inputWa === orderWa);

  if (!emailMatches && !waMatches) {
    return null;
  }

  return fetchOrderRelations(order);
}

const ALLOWED_PROOF_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export async function uploadManualPaymentProof(
  orderNumber: string,
  accessToken: string | null,
  file: File
): Promise<{ ok: boolean; error?: string }> {
  const details = await getOrderDetailAuthorized(orderNumber, accessToken);
  if (!details) {
    return { ok: false, error: "Unauthorized or order not found." };
  }

  if (
    details.order.status !== "pending_payment" &&
    details.order.status !== "payment_review"
  ) {
    return {
      ok: false,
      error: "Payment proof can only be uploaded while payment is pending or under review.",
    };
  }

  if (!ALLOWED_PROOF_MIME.has(file.type)) {
    return {
      ok: false,
      error: "Only JPG, PNG, or WEBP payment receipts are accepted.",
    };
  }

  if (file.size <= 0 || file.size > MAX_PROOF_BYTES) {
    return {
      ok: false,
      error: "Receipt file size must be under 5MB.",
    };
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${details.order.order_number}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createSupabaseAdminClient();
  const { error: uploadError } = await admin.storage
    .from("payment-proofs")
    .upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return { ok: false, error: "Failed to upload payment receipt." };
  }

  const latestPayment = details.payments[0];
  if (latestPayment) {
    await admin
      .from("payments")
      .update({ proof_image_url: path })
      .eq("id", latestPayment.id);
  }

  if (details.order.status === "pending_payment") {
    await admin
      .from("orders")
      .update({ status: "payment_review" })
      .eq("id", details.order.id);

    await admin.from("order_status_history").insert({
      order_id: details.order.id,
      from_status: "pending_payment",
      to_status: "payment_review",
      note: "Customer uploaded manual payment proof",
    });
  }

  return { ok: true };
}

export async function applyVerifiedPaymentWebhook(
  event: VerifiedWebhookEvent
): Promise<{ ok: boolean; error?: string }> {
  const admin = createSupabaseAdminClient();
  const { data: orderData } = await admin
    .from("orders")
    .select("*")
    .eq("order_number", event.orderNumber)
    .maybeSingle();

  if (!orderData) {
    return { ok: false, error: "Order not found." };
  }

  const order = orderData as Order;

  await admin
    .from("payments")
    .update({
      provider: event.provider,
      external_reference: event.externalReference,
      status: event.status,
      paid_at: event.status === "paid" ? new Date().toISOString() : null,
      raw_payload: event.rawPayload,
    })
    .eq("order_id", order.id);

  let nextOrderStatus: OrderStatus | null = null;
  if (event.status === "paid") {
    nextOrderStatus = "paid";
  } else if (event.status === "expired" || event.status === "failed") {
    nextOrderStatus = "cancelled";
  } else if (event.status === "refunded") {
    nextOrderStatus = "refunded";
  }

  if (nextOrderStatus && nextOrderStatus !== order.status) {
    await admin
      .from("orders")
      .update({ status: nextOrderStatus })
      .eq("id", order.id);

    await admin.from("order_status_history").insert({
      order_id: order.id,
      from_status: order.status,
      to_status: nextOrderStatus,
      note: `Verified ${event.provider} webhook (${event.status})`,
    });

    if (nextOrderStatus === "cancelled" || nextOrderStatus === "refunded") {
      await admin.rpc("restore_order_stock", {
        p_order_id: order.id,
        p_actor_id: null,
        p_reason: `webhook_${event.status}`,
      });
    }
  }

  return { ok: true };
}
