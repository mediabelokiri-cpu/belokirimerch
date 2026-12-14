import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoreProductCardItem } from "@/services/public-storefront.service";
import type {
  Category,
  Collection,
  Product,
  ProductImage,
  ProductVariant,
} from "@/types/database";

export type ShopSortOption = "latest" | "featured" | "price_asc" | "price_desc";

export interface ShopCatalogFilters {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  sort?: ShopSortOption;
  page?: number;
  pageSize?: number;
}

export interface ShopCatalogResult {
  products: StoreProductCardItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Category[];
  sizes: string[];
  colors: string[];
}

export interface ProductDetailData {
  product: Product;
  category: Category | null;
  images: ProductImage[];
  variants: ProductVariant[];
  relatedProducts: StoreProductCardItem[];
}

type RawProduct = Product & {
  categories?: Category | null;
  product_images?: ProductImage[];
  product_variants?: ProductVariant[];
};

function toProductCard(product: RawProduct): StoreProductCardItem {
  const images = (product.product_images ?? []).slice().sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const activeVariants = (product.product_variants ?? []).filter((v) => v.is_active);
  const totalStock = activeVariants.reduce(
    (sum, v) => sum + Math.max(0, v.stock_quantity),
    0
  );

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
}

function getEffectivePrice(p: RawProduct): number {
  return p.discount_price !== null ? Number(p.discount_price) : Number(p.base_price);
}

export async function getShopCatalog(
  filters: ShopCatalogFilters
): Promise<ShopCatalogResult> {
  const pageSize = filters.pageSize ?? 12;
  const currentPage = Math.max(1, filters.page ?? 1);

  if (!isSupabaseConfigured()) {
    return {
      products: [],
      totalCount: 0,
      page: currentPage,
      pageSize,
      totalPages: 1,
      categories: [],
      sizes: [],
      colors: [],
    };
  }

  const supabase = await createSupabaseServerClient();

  const [{ data: categoriesData }, { data: productsData }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*, categories(*), product_images(*), product_variants(*)")
      .eq("status", "active"),
  ]);

  const categories = (categoriesData ?? []) as Category[];
  const allProducts = (productsData ?? []) as RawProduct[];

  // Build facets from all active products & variants
  const sizeSet = new Set<string>();
  const colorSet = new Set<string>();
  for (const prod of allProducts) {
    for (const v of prod.product_variants ?? []) {
      if (v.is_active) {
        sizeSet.add(v.size);
        colorSet.add(v.color);
      }
    }
  }

  const query = filters.q?.trim().toLowerCase() ?? "";
  const categorySlug = filters.category?.trim().toLowerCase() ?? "";
  const sizeFilter = filters.size?.trim().toLowerCase() ?? "";
  const colorFilter = filters.color?.trim().toLowerCase() ?? "";

  let filtered = allProducts.filter((prod) => {
    if (query) {
      const hay = `${prod.name} ${prod.description}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }

    if (categorySlug) {
      if ((prod.categories?.slug ?? "").toLowerCase() !== categorySlug) {
        return false;
      }
    }

    if (sizeFilter || colorFilter) {
      const hasMatchingVariant = (prod.product_variants ?? []).some((v) => {
        if (!v.is_active) return false;
        if (sizeFilter && v.size.toLowerCase() !== sizeFilter) return false;
        if (colorFilter && v.color.toLowerCase() !== colorFilter) return false;
        return true;
      });
      if (!hasMatchingVariant) return false;
    }

    return true;
  });

  const sort = filters.sort ?? "latest";
  filtered = filtered.slice().sort((a, b) => {
    if (sort === "price_asc") {
      return getEffectivePrice(a) - getEffectivePrice(b);
    }
    if (sort === "price_desc") {
      return getEffectivePrice(b) - getEffectivePrice(a);
    }
    if (sort === "featured") {
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + pageSize).map(toProductCard);

  return {
    products: pageItems,
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
    categories,
    sizes: Array.from(sizeSet),
    colors: Array.from(colorSet),
  };
}

export async function getProductDetailBySlug(
  slug: string
): Promise<ProductDetailData | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("products")
    .select("*, categories(*), product_images(*), product_variants(*)")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!data) return null;

  const raw = data as RawProduct;
  const images = (raw.product_images ?? []).slice().sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const variants = (raw.product_variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.size.localeCompare(b.size));

  let relatedQuery = supabase
    .from("products")
    .select("*, product_images(*), product_variants(*)")
    .eq("status", "active")
    .neq("id", raw.id)
    .limit(4);

  if (raw.category_id) {
    relatedQuery = relatedQuery.eq("category_id", raw.category_id);
  }

  const { data: relatedData } = await relatedQuery;

  return {
    product: raw,
    category: raw.categories ?? null,
    images,
    variants,
    relatedProducts: ((relatedData ?? []) as RawProduct[]).map(toProductCard),
  };
}

export async function getActiveCollections(): Promise<Collection[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("collections")
    .select("*")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true });

  return (data ?? []) as Collection[];
}

export async function getCollectionDetailBySlug(slug: string): Promise<{
  collection: Collection;
  products: StoreProductCardItem[];
} | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data: col } = await supabase
    .from("collections")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!col) return null;

  const { data: rows } = await supabase
    .from("collection_products")
    .select("sort_order, products(*, product_images(*), product_variants(*))")
    .eq("collection_id", col.id)
    .order("sort_order", { ascending: true });

  const products = (rows ?? [])
    .map((r) => r.products as unknown as RawProduct | null)
    .filter((p): p is RawProduct => Boolean(p && p.status === "active"))
    .map(toProductCard);

  return {
    collection: col as Collection,
    products,
  };
}
