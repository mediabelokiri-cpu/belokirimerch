"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminCategorySchema,
  adminCollectionSchema,
  adminOrderUpdateSchema,
  adminProductSchema,
  adminPromotionSchema,
  adminRoleAssignSchema,
  adminShipmentUpdateSchema,
  adminStockAdjustSchema,
  adminVariantSchema,
} from "@/lib/validations/admin";
import { logAdminActivity } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export interface AdminActionState {
  ok?: boolean;
  error?: string;
  success?: string;
}

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

async function uploadMediaToBucket(
  bucket: "product-images" | "brand-assets",
  folder: string,
  file: File
): Promise<{ url?: string; error?: string }> {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return { error: "Only JPG, PNG, or WEBP images are supported." };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { error: "Image file size must be <= 5MB." };
  }

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });

  if (error) {
    return { error: "Failed to upload image to Supabase Storage." };
  }

  const { data } = admin.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl };
}

/* ==================== PRODUCTS & VARIANTS ==================== */

export async function createAdminProductAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);

  const parsed = adminProductSchema.safeParse({
    categoryId: formData.get("categoryId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    basePrice: formData.get("basePrice"),
    discountPrice: formData.get("discountPrice"),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "on",
    isNewArrival: formData.get("isNewArrival") === "on",
    metaTitle: formData.get("metaTitle"),
    metaDescription: formData.get("metaDescription"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("products")
    .insert({
      category_id: parsed.data.categoryId || null,
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      base_price: parsed.data.basePrice,
      discount_price: parsed.data.discountPrice,
      status: parsed.data.status,
      is_featured: parsed.data.isFeatured,
      is_new_arrival: parsed.data.isNewArrival,
      meta_title: parsed.data.metaTitle || null,
      meta_description: parsed.data.metaDescription || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Failed to create product." };
  }

  await logAdminActivity(ctx.userId, "product.create", "product", data.id, {
    name: parsed.data.name,
    slug: parsed.data.slug,
  });

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
  redirect(`/admin/products/${data.id}`);
}

export async function updateAdminProductAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return { error: "Missing product ID." };

  const parsed = adminProductSchema.safeParse({
    categoryId: formData.get("categoryId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    basePrice: formData.get("basePrice"),
    discountPrice: formData.get("discountPrice"),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "on",
    isNewArrival: formData.get("isNewArrival") === "on",
    metaTitle: formData.get("metaTitle"),
    metaDescription: formData.get("metaDescription"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  const collectionIds = formData
    .getAll("collectionIds")
    .map((v) => String(v))
    .filter(Boolean);

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("products")
    .update({
      category_id: parsed.data.categoryId || null,
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      base_price: parsed.data.basePrice,
      discount_price: parsed.data.discountPrice,
      status: parsed.data.status,
      is_featured: parsed.data.isFeatured,
      is_new_arrival: parsed.data.isNewArrival,
      meta_title: parsed.data.metaTitle || null,
      meta_description: parsed.data.metaDescription || null,
    })
    .eq("id", productId);

  if (error) {
    return { error: error.message };
  }

  await admin.from("collection_products").delete().eq("product_id", productId);
  if (collectionIds.length > 0) {
    await admin.from("collection_products").insert(
      collectionIds.map((cid, index) => ({
        collection_id: cid,
        product_id: productId,
        sort_order: index,
      }))
    );
  }

  await logAdminActivity(ctx.userId, "product.update", "product", productId, {
    status: parsed.data.status,
  });

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath(`/product/${parsed.data.slug}`);
  revalidatePath("/");
  return { ok: true, success: "Product updated." };
}

export async function uploadProductImageAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const productId = String(formData.get("productId") ?? "");
  const altText = String(formData.get("altText") ?? "").trim();
  const isPrimary = formData.get("isPrimary") === "on";
  const file = formData.get("imageFile");

  if (!productId || !(file instanceof File) || file.size === 0) {
    return { error: "Select a valid product image file." };
  }

  const upload = await uploadMediaToBucket("product-images", productId, file);
  if (!upload.url) {
    return { error: upload.error ?? "Upload failed." };
  }

  const admin = createSupabaseAdminClient();
  if (isPrimary) {
    await admin
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", productId);
  }

  const { error } = await admin.from("product_images").insert({
    product_id: productId,
    image_url: upload.url,
    alt_text: altText || "BELOKIRI product",
    is_primary: isPrimary,
  });

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "product_image.upload", "product", productId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true, success: "Product image uploaded." };
}

export async function deleteProductImageAction(formData: FormData): Promise<void> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const imageId = String(formData.get("imageId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  if (!imageId) return;

  const admin = createSupabaseAdminClient();
  await admin.from("product_images").delete().eq("id", imageId);
  await logAdminActivity(ctx.userId, "product_image.delete", "product", productId);
  revalidatePath(`/admin/products/${productId}`);
}

export async function createVariantAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminVariantSchema.safeParse({
    productId: formData.get("productId"),
    sku: formData.get("sku"),
    size: formData.get("size"),
    color: formData.get("color"),
    colorHex: formData.get("colorHex"),
    priceOverride: formData.get("priceOverride"),
    stockQuantity: formData.get("stockQuantity"),
    isActive: formData.get("isActive") !== "off",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid variant data." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("product_variants")
    .insert({
      product_id: parsed.data.productId,
      sku: parsed.data.sku,
      size: parsed.data.size,
      color: parsed.data.color,
      color_hex: parsed.data.colorHex || null,
      price_override: parsed.data.priceOverride,
      stock_quantity: parsed.data.stockQuantity,
      is_active: parsed.data.isActive,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Failed to add variant." };
  }

  if (parsed.data.stockQuantity > 0) {
    await admin.from("inventory_logs").insert({
      variant_id: data.id,
      delta: parsed.data.stockQuantity,
      previous_stock: 0,
      new_stock: parsed.data.stockQuantity,
      reason: "initial_variant_stock",
      actor_id: ctx.userId,
    });
  }

  await logAdminActivity(ctx.userId, "variant.create", "product_variant", data.id, {
    sku: parsed.data.sku,
  });

  revalidatePath(`/admin/products/${parsed.data.productId}`);
  revalidatePath("/shop");
  return { ok: true, success: `Variant ${parsed.data.sku} added.` };
}

export async function adjustVariantStockAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const productId = String(formData.get("productId") ?? "");

  const parsed = adminStockAdjustSchema.safeParse({
    variantId: formData.get("variantId"),
    newStock: formData.get("newStock"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid stock input." };
  }

  const admin = createSupabaseAdminClient();
  const { data: current } = await admin
    .from("product_variants")
    .select("stock_quantity, sku")
    .eq("id", parsed.data.variantId)
    .single();

  if (!current) return { error: "Variant not found." };

  const previousStock = current.stock_quantity;
  const delta = parsed.data.newStock - previousStock;

  const { error } = await admin
    .from("product_variants")
    .update({ stock_quantity: parsed.data.newStock })
    .eq("id", parsed.data.variantId);

  if (error) return { error: error.message };

  await admin.from("inventory_logs").insert({
    variant_id: parsed.data.variantId,
    delta,
    previous_stock: previousStock,
    new_stock: parsed.data.newStock,
    reason: parsed.data.reason,
    actor_id: ctx.userId,
  });

  await logAdminActivity(
    ctx.userId,
    "inventory.adjust",
    "product_variant",
    parsed.data.variantId,
    { sku: current.sku, delta, newStock: parsed.data.newStock }
  );

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin");
  return { ok: true, success: `Stock updated for ${current.sku}.` };
}

/* ==================== CATEGORIES, COLLECTIONS, PROMOTIONS ==================== */

export async function createCategoryAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminCategorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("categories")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      sort_order: parsed.data.sortOrder,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Failed to create category." };

  await logAdminActivity(ctx.userId, "category.create", "category", data.id);
  revalidatePath("/admin/taxonomy");
  revalidatePath("/shop");
  return { ok: true, success: `Category "${parsed.data.name}" created.` };
}

export async function createCollectionAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminCollectionSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    coverImageUrl: formData.get("coverImageUrl"),
    isFeatured: formData.get("isFeatured") === "on",
    isActive: formData.get("isActive") !== "off",
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid collection." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("collections")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      cover_image_url: parsed.data.coverImageUrl || null,
      is_featured: parsed.data.isFeatured,
      is_active: parsed.data.isActive,
      sort_order: parsed.data.sortOrder,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Failed to create collection." };

  await logAdminActivity(ctx.userId, "collection.create", "collection", data.id);
  revalidatePath("/admin/taxonomy");
  revalidatePath("/collections");
  revalidatePath("/");
  return { ok: true, success: `Collection "${parsed.data.title}" created.` };
}

export async function createPromotionAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminPromotionSchema.safeParse({
    name: formData.get("name"),
    code: String(formData.get("code") ?? "").toUpperCase(),
    discountType: formData.get("discountType"),
    discountValue: formData.get("discountValue"),
    minPurchase: formData.get("minPurchase") || 0,
    isActive: formData.get("isActive") !== "off",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid promotion." };
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("promotions")
    .insert({
      name: parsed.data.name,
      code: parsed.data.code,
      discount_type: parsed.data.discountType,
      discount_value: parsed.data.discountValue,
      min_purchase: parsed.data.minPurchase,
      is_active: parsed.data.isActive,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Failed to create promo." };

  await logAdminActivity(ctx.userId, "promotion.create", "promotion", data.id, {
    code: parsed.data.code,
  });
  revalidatePath("/admin/taxonomy");
  return { ok: true, success: `Promo code "${parsed.data.code}" created.` };
}

/* ==================== ORDERS, PAYMENTS & SHIPPING ==================== */

export async function updateOrderStatusAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminOrderUpdateSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid order update." };
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("status, order_number")
    .eq("id", parsed.data.orderId)
    .single();

  if (!order) return { error: "Order not found." };

  const { error } = await admin
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.orderId);

  if (error) return { error: error.message };

  await admin.from("order_status_history").insert({
    order_id: parsed.data.orderId,
    from_status: order.status,
    to_status: parsed.data.status,
    changed_by: ctx.userId,
    note: parsed.data.note || "Updated via Admin Dashboard",
  });

  if (parsed.data.status === "paid") {
    await admin
      .from("payments")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("order_id", parsed.data.orderId);
  }

  if (
    parsed.data.status === "cancelled" ||
    parsed.data.status === "refunded"
  ) {
    await admin.rpc("restore_order_stock", {
      p_order_id: parsed.data.orderId,
      p_actor_id: ctx.userId,
      p_reason: `admin_${parsed.data.status}`,
    });
  }

  await logAdminActivity(ctx.userId, "order.status_update", "order", parsed.data.orderId, {
    orderNumber: order.order_number,
    from: order.status,
    to: parsed.data.status,
  });

  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true, success: `Order updated to ${parsed.data.status}.` };
}

export async function updateShipmentAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const parsed = adminShipmentUpdateSchema.safeParse({
    orderId: formData.get("orderId"),
    courier: formData.get("courier"),
    service: formData.get("service"),
    trackingNumber: formData.get("trackingNumber"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid shipment data." };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("shipments")
    .update({
      courier: parsed.data.courier,
      service: parsed.data.service,
      tracking_number: parsed.data.trackingNumber || null,
      status: parsed.data.status,
      shipped_at:
        parsed.data.status === "shipped" ? new Date().toISOString() : undefined,
      delivered_at:
        parsed.data.status === "delivered" ? new Date().toISOString() : undefined,
    })
    .eq("order_id", parsed.data.orderId);

  if (error) return { error: error.message };

  await logAdminActivity(
    ctx.userId,
    "shipment.update",
    "order",
    parsed.data.orderId,
    { trackingNumber: parsed.data.trackingNumber, status: parsed.data.status }
  );

  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  return { ok: true, success: "Shipping details updated." };
}

/* ==================== WEBSITE SETTINGS & ROLES (SUPER_ADMIN) ==================== */

export async function updateSiteSettingAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN"]);
  const key = String(formData.get("settingKey") ?? "").trim();
  const jsonText = String(formData.get("jsonValue") ?? "").trim();

  if (!key) return { error: "Setting key is required." };

  let parsedValue: Record<string, unknown>;
  try {
    parsedValue = JSON.parse(jsonText) as Record<string, unknown>;
  } catch {
    return { error: "Invalid JSON syntax in settings payload." };
  }

  const imageFile = formData.get("assetFile");
  const targetField = String(formData.get("assetTargetField") ?? "image_url");
  if (imageFile instanceof File && imageFile.size > 0) {
    const upload = await uploadMediaToBucket("brand-assets", key, imageFile);
    if (!upload.url) return { error: upload.error ?? "Upload failed." };
    parsedValue[targetField] = upload.url;
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("site_settings").upsert(
    {
      key,
      value: parsedValue,
      is_public: true,
      updated_by: ctx.userId,
    },
    { onConflict: "key" }
  );

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "site_setting.update", "site_settings", key);
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/settings");
  return { ok: true, success: `Setting "${key}" saved.` };
}

export async function assignAdminRoleAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN"]);
  const parsed = adminRoleAssignSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid role assignment." };
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email")
    .ilike("email", parsed.data.email)
    .maybeSingle();

  if (!profile) {
    return {
      error: "No registered user found with that email. User must sign up first.",
    };
  }

  const { error } = await admin.from("admin_roles").upsert(
    {
      user_id: profile.id,
      role: parsed.data.role,
      assigned_by: ctx.userId,
    },
    { onConflict: "user_id" }
  );

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "admin_role.assign", "admin_roles", profile.id, {
    email: profile.email,
    role: parsed.data.role,
  });

  revalidatePath("/admin/users");
  return { ok: true, success: `Assigned ${parsed.data.role} to ${profile.email}.` };
}

export async function revokeAdminRoleAction(formData: FormData): Promise<void> {
  const ctx = await requireAdminRole(["SUPER_ADMIN"]);
  const roleId = String(formData.get("roleId") ?? "");
  if (!roleId) return;

  const admin = createSupabaseAdminClient();
  const { data: target } = await admin
    .from("admin_roles")
    .select("user_id, role")
    .eq("id", roleId)
    .maybeSingle();

  if (!target || target.user_id === ctx.userId) {
    return;
  }

  await admin.from("admin_roles").delete().eq("id", roleId);
  await logAdminActivity(ctx.userId, "admin_role.revoke", "admin_roles", target.user_id, {
    previousRole: target.role,
  });

  revalidatePath("/admin/users");
}
