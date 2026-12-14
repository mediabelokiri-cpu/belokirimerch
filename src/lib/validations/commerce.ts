import { z } from "zod";

export const addToCartSchema = z.object({
  variantId: z.string().uuid("Select a valid product variant."),
  quantity: z.number().int().min(1).max(20),
});

export const updateCartQtySchema = z.object({
  cartItemId: z.string().uuid(),
  quantity: z.number().int().min(0).max(20),
});

export const guestCheckoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Full name is required.")
    .max(100, "Full name is too long."),
  customerWhatsapp: z
    .string()
    .trim()
    .min(8, "Enter a valid WhatsApp number.")
    .max(20, "WhatsApp number is too long.")
    .regex(/^[\d+\s()-]{8,20}$/, "Use digits only (e.g. 08123456789 or 628123456789)."),
  customerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .optional()
    .or(z.literal("")),
  province: z.string().trim().min(2, "Province is required.").max(80),
  city: z.string().trim().min(2, "City / Regency is required.").max(80),
  district: z.string().trim().min(2, "District is required.").max(80),
  fullAddress: z.string().trim().min(8, "Full address is required.").max(400),
  postalCode: z.string().trim().max(15).optional().or(z.literal("")),
  orderNotes: z.string().trim().max(300).optional().or(z.literal("")),
  courier: z.string().trim().min(1, "Select a courier.").max(40),
  service: z.string().trim().min(1, "Select a shipping service.").max(40),
  paymentMethod: z.enum(["bank_transfer", "qris"]),
  promoCode: z.string().trim().max(40).optional().or(z.literal("")),
});

export const trackingLookupSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(5, "Order number is required.")
    .max(40),
  contact: z
    .string()
    .trim()
    .min(5, "Enter the WhatsApp number or email used at checkout.")
    .max(100),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
});

export const userAddressSchema = z.object({
  label: z.string().trim().min(1, "Label is required.").max(40),
  recipientName: z.string().trim().min(2, "Recipient name is required.").max(100),
  whatsappNumber: z.string().trim().min(8, "WhatsApp number is required.").max(20),
  province: z.string().trim().min(2, "Province is required.").max(80),
  city: z.string().trim().min(2, "City / Regency is required.").max(80),
  district: z.string().trim().min(2, "District is required.").max(80),
  fullAddress: z.string().trim().min(8, "Full address is required.").max(400),
  postalCode: z.string().trim().max(15).optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export type GuestCheckoutInput = z.infer<typeof guestCheckoutSchema>;
export type TrackingLookupInput = z.infer<typeof trackingLookupSchema>;
