"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  addToCartSchema,
  guestCheckoutSchema,
  profileUpdateSchema,
  updateCartQtySchema,
  userAddressSchema,
} from "@/lib/validations/commerce";
import {
  addVariantToCart,
  getCartSnapshot,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart.service";
import {
  createOrderFromCart,
  uploadManualPaymentProof,
  validatePromoCodeServer,
} from "@/services/order.service";

export interface ActionFeedback {
  ok?: boolean;
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

export async function addToCartAction(
  variantId: string,
  quantity: number
): Promise<ActionFeedback> {
  const parsed = addToCartSchema.safeParse({ variantId, quantity });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid item selection.",
    };
  }

  const res = await addVariantToCart(parsed.data.variantId, parsed.data.quantity);
  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  revalidatePath("/", "layout");
  revalidatePath("/cart");
  return { ok: true, success: "Added to cart." };
}

export async function updateCartQuantityAction(
  cartItemId: string,
  quantity: number
): Promise<ActionFeedback> {
  const parsed = updateCartQtySchema.safeParse({ cartItemId, quantity });
  if (!parsed.success) {
    return { ok: false, error: "Invalid quantity." };
  }

  const res = await updateCartItemQuantity(
    parsed.data.cartItemId,
    parsed.data.quantity
  );
  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  revalidatePath("/", "layout");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { ok: true };
}

export async function removeCartItemAction(cartItemId: string): Promise<void> {
  await removeCartItem(cartItemId);
  revalidatePath("/", "layout");
  revalidatePath("/cart");
  revalidatePath("/checkout");
}

export async function validatePromoCodeAction(code: string): Promise<{
  valid: boolean;
  discountAmount: number;
  promotionName?: string;
  error?: string;
}> {
  const cart = await getCartSnapshot();
  return validatePromoCodeServer(code, cart.subtotal);
}

export async function submitCheckoutAction(
  _prevState: ActionFeedback,
  formData: FormData
): Promise<ActionFeedback> {
  const parsed = guestCheckoutSchema.safeParse({
    customerName: formData.get("customerName"),
    customerWhatsapp: formData.get("customerWhatsapp"),
    customerEmail: formData.get("customerEmail"),
    province: formData.get("province"),
    city: formData.get("city"),
    district: formData.get("district"),
    fullAddress: formData.get("fullAddress"),
    postalCode: formData.get("postalCode"),
    orderNotes: formData.get("orderNotes"),
    courier: formData.get("courier"),
    service: formData.get("service"),
    paymentMethod: formData.get("paymentMethod"),
    promoCode: formData.get("promoCode"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please check the highlighted fields before placing your order.",
      fieldErrors,
    };
  }

  const result = await createOrderFromCart(parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  revalidatePath("/", "layout");
  revalidatePath("/cart");
  redirect(
    `/order/${encodeURIComponent(result.orderNumber)}?token=${encodeURIComponent(result.accessToken)}`
  );
}

export async function uploadPaymentProofAction(
  _prevState: ActionFeedback,
  formData: FormData
): Promise<ActionFeedback> {
  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const accessToken = String(formData.get("accessToken") ?? "").trim() || null;
  const file = formData.get("proofFile");

  if (!orderNumber || !(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Select a receipt image to upload." };
  }

  const res = await uploadManualPaymentProof(orderNumber, accessToken, file);
  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  revalidatePath(`/order/${orderNumber}`);
  return {
    ok: true,
    success: "Payment receipt uploaded. Your order is now under Payment Review.",
  };
}

export async function toggleWishlistAction(
  productId: string
): Promise<{ ok: boolean; wishlisted?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Database not configured." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sign in to save items to your wishlist." };
  }

  const { data: existing } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlists").delete().eq("id", existing.id);
    revalidatePath("/account/wishlist");
    return { ok: true, wishlisted: false };
  }

  const { error } = await supabase.from("wishlists").insert({
    user_id: user.id,
    product_id: productId,
  });

  if (error) {
    return { ok: false, error: "Failed to update wishlist." };
  }

  revalidatePath("/account/wishlist");
  return { ok: true, wishlisted: true };
}

export async function updateProfileAction(
  _prevState: ActionFeedback,
  formData: FormData
): Promise<ActionFeedback> {
  const parsed = profileUpdateSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "form")] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in required." };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: "Failed to update profile." };
  }

  revalidatePath("/account/profile");
  return { ok: true, success: "Profile updated." };
}

export async function saveAddressAction(
  _prevState: ActionFeedback,
  formData: FormData
): Promise<ActionFeedback> {
  const parsed = userAddressSchema.safeParse({
    label: formData.get("label"),
    recipientName: formData.get("recipientName"),
    whatsappNumber: formData.get("whatsappNumber"),
    province: formData.get("province"),
    city: formData.get("city"),
    district: formData.get("district"),
    fullAddress: formData.get("fullAddress"),
    postalCode: formData.get("postalCode"),
    isDefault: formData.get("isDefault") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? "form")] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in required." };

  if (parsed.data.isDefault) {
    await supabase
      .from("user_addresses")
      .update({ is_default: false })
      .eq("user_id", user.id);
  }

  const { error } = await supabase.from("user_addresses").insert({
    user_id: user.id,
    label: parsed.data.label,
    recipient_name: parsed.data.recipientName,
    whatsapp_number: parsed.data.whatsappNumber,
    province: parsed.data.province,
    city: parsed.data.city,
    district: parsed.data.district,
    full_address: parsed.data.fullAddress,
    postal_code: parsed.data.postalCode || "",
    is_default: Boolean(parsed.data.isDefault),
  });

  if (error) {
    return { ok: false, error: "Failed to save address." };
  }

  revalidatePath("/account/profile");
  return { ok: true, success: "Address saved." };
}

export async function deleteAddressAction(addressId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("user_addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id);

  revalidatePath("/account/profile");
}
