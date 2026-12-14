import { formatCurrencyIDR } from "@/lib/utils/format";

export interface WhatsAppOrderPayload {
  productName: string;
  sku: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  productUrl: string;
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Generates automatic WhatsApp Order link containing all PRD Section 8.3 fields:
 * Product name, SKU, Size, Color, Quantity, Price, and Product URL.
 */
export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  payload: WhatsAppOrderPayload
): string | null {
  const normalized = normalizeWhatsAppNumber(whatsappNumber);
  if (!normalized) return null;

  const lines = [
    "Halo BELOKIRI®, saya ingin memesan produk berikut:",
    "",
    `Product: ${payload.productName}`,
    `SKU: ${payload.sku}`,
    `Size: ${payload.size}`,
    `Color: ${payload.color}`,
    `Quantity: ${payload.quantity}`,
    `Price: ${formatCurrencyIDR(payload.unitPrice * payload.quantity)}`,
    `Product URL: ${payload.productUrl}`,
  ];

  return `https://wa.me/${normalized}?text=${encodeURIComponent(lines.join("\n"))}`;
}
