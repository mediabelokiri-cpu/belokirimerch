import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoreProductCardItem } from "@/services/public-storefront.service";
import type {
  Order,
  Product,
  ProductImage,
  ProductVariant,
  Profile,
  UserAddress,
} from "@/types/database";

export async function getCustomerAccountOverview(userId: string): Promise<{
  profile: Profile | null;
  addresses: UserAddress[];
}> {
  const supabase = await createSupabaseServerClient();
  const [{ data: profile }, { data: addresses }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  return {
    profile: (profile as Profile | null) ?? null,
    addresses: (addresses ?? []) as UserAddress[],
  };
}

export async function getCustomerOrdersList(userId: string): Promise<Order[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return (data ?? []) as Order[];
}

export async function getCustomerWishlistProducts(
  userId: string
): Promise<StoreProductCardItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("wishlists")
    .select(
      "id, products(*, product_images(*), product_variants(stock_quantity, is_active))"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  type JoinedWishlist = {
    id: string;
    products:
      | (Product & {
          product_images?: ProductImage[];
          product_variants?: Pick<ProductVariant, "stock_quantity" | "is_active">[];
        })
      | null;
  };

  return ((data ?? []) as unknown as JoinedWishlist[])
    .map((row) => row.products)
    .filter((p): p is NonNullable<JoinedWishlist["products"]> =>
      Boolean(p && p.status === "active")
    )
    .map((product) => {
      const images = (product.product_images ?? []).slice().sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return a.sort_order - b.sort_order;
      });
      const totalStock = (product.product_variants ?? [])
        .filter((v) => v.is_active)
        .reduce((sum, v) => sum + Math.max(0, v.stock_quantity), 0);

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        base_price: Number(product.base_price),
        discount_price:
          product.discount_price !== null ? Number(product.discount_price) : null,
        is_new_arrival: product.is_new_arrival,
        is_featured: product.is_featured,
        primary_image_url: images[0]?.image_url ?? null,
        primary_image_alt: images[0]?.alt_text || product.name,
        total_stock: totalStock,
      };
    });
}
