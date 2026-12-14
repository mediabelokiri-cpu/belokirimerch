import { z } from "zod";

export const adminProductSchema = z.object({
  categoryId: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z.string().trim().min(2, "Slug is required.").max(160),
  description: z.string().trim().max(4000).default(""),
  basePrice: z.coerce.number().min(0, "Base price must be >= 0."),
  discountPrice: z
    .union([z.coerce.number().min(0), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : Number(v))),
  status: z.enum(["draft", "active", "archived"]),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  metaTitle: z.string().trim().max(160).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminVariantSchema = z.object({
  productId: z.string().uuid(),
  sku: z.string().trim().min(2, "SKU is required.").max(64),
  size: z.string().trim().min(1, "Size is required.").max(24),
  color: z.string().trim().min(1, "Color is required.").max(40),
  colorHex: z.string().trim().max(16).optional().or(z.literal("")),
  priceOverride: z
    .union([z.coerce.number().min(0), z.literal("")])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : Number(v))),
  stockQuantity: z.coerce.number().int().min(0, "Stock cannot be negative."),
  isActive: z.boolean().default(true),
});

export const adminStockAdjustSchema = z.object({
  variantId: z.string().uuid(),
  newStock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  reason: z.string().trim().min(2, "Adjustment reason is required.").max(120),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminCollectionSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  coverImageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminPromotionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(40),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.coerce.number().min(0),
  minPurchase: z.coerce.number().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const adminOrderUpdateSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "pending_payment",
    "payment_review",
    "paid",
    "processing",
    "shipped",
    "completed",
    "cancelled",
    "refunded",
  ]),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminShipmentUpdateSchema = z.object({
  orderId: z.string().uuid(),
  courier: z.string().trim().max(60),
  service: z.string().trim().max(60),
  trackingNumber: z.string().trim().max(100),
  status: z.enum([
    "pending",
    "packed",
    "shipped",
    "in_transit",
    "delivered",
    "returned",
  ]),
});

export const adminRoleAssignSchema = z.object({
  email: z.string().trim().email("Enter a valid registered user email."),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]),
});
