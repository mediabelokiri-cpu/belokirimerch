import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Product, ProductImage, ProductVariant } from "@/types/database";

const CART_COOKIE_NAME = "belokiri_cart_token";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface CartItemSnapshot {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  sku: string;
  size: string;
  color: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  availableStock: number;
  lineTotal: number;
  imageUrl: string | null;
}

export interface CartSnapshot {
  cartId: string | null;
  items: CartItemSnapshot[];
  subtotal: number;
  itemCount: number;
}

type JoinedCartItemRow = {
  id: string;
  quantity: number;
  variant_id: string;
  product_variants:
    | (ProductVariant & {
        products:
          | (Product & {
              product_images?: ProductImage[];
            })
          | null;
      })
    | null;
};

async function resolveCurrentUserId(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

async function mergeGuestCartIntoUserCart(
  guestToken: string,
  userId: string
): Promise<string> {
  const admin = createSupabaseAdminClient();

  const [{ data: guestCart }, { data: userCart }] = await Promise.all([
    admin.from("carts").select("id").eq("guest_token", guestToken).maybeSingle(),
    admin.from("carts").select("id").eq("user_id", userId).maybeSingle(),
  ]);

  if (!guestCart) {
    if (userCart) return userCart.id;
    const { data: created, error } = await admin
      .from("carts")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (error || !created) throw new Error("Failed to create user cart.");
    return created.id;
  }

  if (!userCart) {
    await admin
      .from("carts")
      .update({ user_id: userId, guest_token: null })
      .eq("id", guestCart.id);
    return guestCart.id;
  }

  // Merge items from guest cart into user cart
  const { data: guestItems } = await admin
    .from("cart_items")
    .select("id, variant_id, quantity")
    .eq("cart_id", guestCart.id);

  for (const item of guestItems ?? []) {
    const { data: existing } = await admin
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", userCart.id)
      .eq("variant_id", item.variant_id)
      .maybeSingle();

    if (existing) {
      await admin
        .from("cart_items")
        .update({ quantity: Math.min(20, existing.quantity + item.quantity) })
        .eq("id", existing.id);
    } else {
      await admin.from("cart_items").insert({
        cart_id: userCart.id,
        variant_id: item.variant_id,
        quantity: item.quantity,
      });
    }
  }

  await admin.from("carts").delete().eq("id", guestCart.id);
  return userCart.id;
}

async function getExistingCartId(createIfMissing: boolean): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = await cookies();
  const guestToken = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;
  const userId = await resolveCurrentUserId();
  const admin = createSupabaseAdminClient();

  if (userId) {
    if (guestToken) {
      const mergedId = await mergeGuestCartIntoUserCart(guestToken, userId);
      if (createIfMissing) {
        cookieStore.delete(CART_COOKIE_NAME);
      }
      return mergedId;
    }

    const { data: userCart } = await admin
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    if (userCart) return userCart.id;
    if (!createIfMissing) return null;

    const { data: created, error } = await admin
      .from("carts")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (error || !created) throw new Error("Unable to initialize cart.");
    return created.id;
  }

  if (guestToken) {
    const { data: guestCart } = await admin
      .from("carts")
      .select("id")
      .eq("guest_token", guestToken)
      .maybeSingle();

    if (guestCart) return guestCart.id;
  }

  if (!createIfMissing) return null;

  const newToken = crypto.randomBytes(24).toString("hex");
  const { data: created, error } = await admin
    .from("carts")
    .insert({ guest_token: newToken })
    .select("id")
    .single();

  if (error || !created) throw new Error("Unable to initialize guest cart.");

  cookieStore.set(CART_COOKIE_NAME, newToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_COOKIE_MAX_AGE,
  });

  return created.id;
}

export async function getCartSnapshot(): Promise<CartSnapshot> {
  if (!isSupabaseConfigured()) {
    return { cartId: null, items: [], subtotal: 0, itemCount: 0 };
  }

  try {
    const cartId = await getExistingCartId(false);
    if (!cartId) {
      return { cartId: null, items: [], subtotal: 0, itemCount: 0 };
    }

    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("cart_items")
      .select(
        "id, quantity, variant_id, product_variants(*, products(*, product_images(*)))"
      )
      .eq("cart_id", cartId)
      .order("created_at", { ascending: true });

    const rows = (data ?? []) as unknown as JoinedCartItemRow[];
    const items: CartItemSnapshot[] = [];

    for (const row of rows) {
      const variant = row.product_variants;
      const product = variant?.products;
      if (!variant || !product || product.status !== "active" || !variant.is_active) {
        continue;
      }

      const unitPrice = Number(
        variant.price_override ?? product.discount_price ?? product.base_price
      );
      const originalPrice = Number(variant.price_override ?? product.base_price);
      const images = (product.product_images ?? []).slice().sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return a.sort_order - b.sort_order;
      });

      items.push({
        id: row.id,
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        unitPrice,
        originalPrice,
        quantity: row.quantity,
        availableStock: variant.stock_quantity,
        lineTotal: unitPrice * row.quantity,
        imageUrl: images[0]?.image_url ?? null,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return { cartId, items, subtotal, itemCount };
  } catch {
    return { cartId: null, items: [], subtotal: 0, itemCount: 0 };
  }
}

export async function addVariantToCart(
  variantId: string,
  quantity: number
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Database is not configured." };
  }

  const admin = createSupabaseAdminClient();
  const { data: variant } = await admin
    .from("product_variants")
    .select("id, stock_quantity, is_active, products(status)")
    .eq("id", variantId)
    .maybeSingle();

  const parentStatus = (variant?.products as { status?: string } | null)?.status;
  if (!variant || !variant.is_active || parentStatus !== "active") {
    return { ok: false, error: "Selected variant is unavailable." };
  }

  if (variant.stock_quantity < quantity) {
    return {
      ok: false,
      error: `Only ${variant.stock_quantity} unit(s) available in stock.`,
    };
  }

  const cartId = await getExistingCartId(true);
  if (!cartId) {
    return { ok: false, error: "Could not initialize cart." };
  }

  const { data: existing } = await admin
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("variant_id", variantId)
    .maybeSingle();

  if (existing) {
    const nextQty = existing.quantity + quantity;
    if (nextQty > variant.stock_quantity) {
      return {
        ok: false,
        error: `Cannot exceed available stock (${variant.stock_quantity}).`,
      };
    }

    const { error } = await admin
      .from("cart_items")
      .update({ quantity: nextQty })
      .eq("id", existing.id);

    if (error) return { ok: false, error: "Failed to update cart item." };
    return { ok: true };
  }

  const { error } = await admin.from("cart_items").insert({
    cart_id: cartId,
    variant_id: variantId,
    quantity,
  });

  if (error) return { ok: false, error: "Failed to add item to cart." };
  return { ok: true };
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number
): Promise<{ ok: boolean; error?: string }> {
  const cartId = await getExistingCartId(false);
  if (!cartId) return { ok: false, error: "Cart not found." };

  const admin = createSupabaseAdminClient();

  if (quantity <= 0) {
    await admin
      .from("cart_items")
      .delete()
      .eq("id", cartItemId)
      .eq("cart_id", cartId);
    return { ok: true };
  }

  const { data: existing } = await admin
    .from("cart_items")
    .select("id, variant_id, product_variants(stock_quantity, is_active)")
    .eq("id", cartItemId)
    .eq("cart_id", cartId)
    .maybeSingle();

  if (!existing) {
    return { ok: false, error: "Cart item not found." };
  }

  const variantInfo = existing.product_variants as unknown as {
    stock_quantity: number;
    is_active: boolean;
  } | null;

  if (!variantInfo || !variantInfo.is_active || quantity > variantInfo.stock_quantity) {
    return {
      ok: false,
      error: `Maximum available stock is ${variantInfo?.stock_quantity ?? 0}.`,
    };
  }

  const { error } = await admin
    .from("cart_items")
    .update({ quantity })
    .eq("id", cartItemId)
    .eq("cart_id", cartId);

  if (error) return { ok: false, error: "Failed to update quantity." };
  return { ok: true };
}

export async function removeCartItem(cartItemId: string): Promise<void> {
  const cartId = await getExistingCartId(false);
  if (!cartId) return;

  const admin = createSupabaseAdminClient();
  await admin
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("cart_id", cartId);
}

export async function clearCartById(cartId: string): Promise<void> {
  const admin = createSupabaseAdminClient();
  await admin.from("cart_items").delete().eq("cart_id", cartId);
}
