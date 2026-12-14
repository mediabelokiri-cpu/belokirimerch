import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { BRAND } from "@/config/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Article,
  ArticleCategory,
  Collection,
  CommunitySubmission,
  Product,
  ProductImage,
  ProductVariant,
} from "@/types/database";

export interface HeroSettings {
  headline: string;
  subheadline: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
}

export interface BrandSettings {
  name: string;
  tagline: string;
  logo_url: string;
  whatsapp_number: string;
  contact_email: string;
  instagram_url: string;
}

export interface EditorialStripItem {
  eyebrow: string;
  title: string;
  caption: string;
  href: string;
  image_url: string;
}

export interface FeaturedCampaignSettings {
  eyebrow: string;
  title: string;
  description: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
}

export interface StoreProductCardItem {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  discount_price: number | null;
  is_new_arrival: boolean;
  is_featured: boolean;
  primary_image_url: string | null;
  primary_image_alt: string;
  total_stock: number;
}

export interface CollectionShowcaseData {
  collection: Collection;
  products: StoreProductCardItem[];
}

export interface JournalPreviewItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string | null;
  published_at: string | null;
  category_name: string | null;
}

export interface PublicHomepageData {
  hero: HeroSettings;
  brand: BrandSettings;
  editorialStrip: EditorialStripItem[];
  featuredCampaign: FeaturedCampaignSettings;
  newArrivals: StoreProductCardItem[];
  collectionShowcase: CollectionShowcaseData | null;
  bestSellers: StoreProductCardItem[];
  journalPreview: JournalPreviewItem[];
  communitySpotlight: CommunitySubmission[];
}

const DEFAULT_HERO: HeroSettings = {
  headline: "MELAWAN SEPERLUNYA.",
  subheadline: "Independent Streetwear for Independent Minds.",
  cta_label: "SHOP NOW",
  cta_href: "/shop",
  image_url: "",
};

const DEFAULT_BRAND: BrandSettings = {
  name: BRAND.name,
  tagline: BRAND.tagline,
  logo_url: "",
  whatsapp_number: process.env.WHATSAPP_NUMBER ?? "",
  contact_email: "",
  instagram_url: "",
};

const DEFAULT_EDITORIAL_STRIP: EditorialStripItem[] = [
  {
    eyebrow: "01 // MANIFESTO",
    title: "DARK STREETWEAR ARCHIVE",
    caption: "Cut-and-sew silhouettes built outside mainstream trends.",
    href: "/collections",
    image_url: "",
  },
  {
    eyebrow: "02 // EDITION",
    title: "LIMITED DROP CULTURE",
    caption: "Small-batch production. Tracked per variant SKU.",
    href: "/shop",
    image_url: "",
  },
  {
    eyebrow: "03 // PUBLICATION",
    title: "SUBCULTURE JOURNAL",
    caption: "Essays on music, street photography, art, and critical ideas.",
    href: "/journal",
    image_url: "",
  },
  {
    eyebrow: "04 // COLLABORATION",
    title: "COMMUNITY OPEN CALL",
    caption: "Independent artists, designers, and creative voices.",
    href: "/community",
    image_url: "",
  },
];

const DEFAULT_FEATURED_CAMPAIGN: FeaturedCampaignSettings = {
  eyebrow: "FEATURED CAMPAIGN // V1 DROP",
  title: "INDEPENDENT MINDS IN MONOCHROME",
  description:
    "Experimental graphics, heavyweight cotton, and stark red-black-white contrast engineered for the street.",
  cta_label: "VIEW LOOKBOOK",
  cta_href: "/lookbook",
  image_url: "",
};

type RawProductJoin = Product & {
  product_images?: ProductImage[];
  product_variants?: Pick<ProductVariant, "stock_quantity" | "is_active">[];
};

function mapProductToCard(product: RawProductJoin): StoreProductCardItem {
  const images = (product.product_images ?? []).slice().sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const activeVariants = (product.product_variants ?? []).filter((v) => v.is_active);
  const totalStock = activeVariants.reduce((sum, v) => sum + Math.max(0, v.stock_quantity), 0);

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

export async function getBrandSettings(): Promise<BrandSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_BRAND;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "brand")
      .eq("is_public", true)
      .maybeSingle();

    const value = (data?.value ?? {}) as Partial<BrandSettings>;
    return {
      name: value.name || DEFAULT_BRAND.name,
      tagline: value.tagline || DEFAULT_BRAND.tagline,
      logo_url: value.logo_url || "",
      whatsapp_number: value.whatsapp_number || DEFAULT_BRAND.whatsapp_number,
      contact_email: value.contact_email || "",
      instagram_url: value.instagram_url || "",
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export async function getSiteSettingValue<T extends Record<string, unknown>>(
  key: string,
  fallback: T
): Promise<T> {
  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", key)
      .eq("is_public", true)
      .maybeSingle();

    if (!data?.value || typeof data.value !== "object") {
      return fallback;
    }

    return { ...fallback, ...(data.value as Partial<T>) };
  } catch {
    return fallback;
  }
}

export async function getPublicHomepageData(): Promise<PublicHomepageData> {
  if (!isSupabaseConfigured()) {
    return {
      hero: DEFAULT_HERO,
      brand: DEFAULT_BRAND,
      editorialStrip: DEFAULT_EDITORIAL_STRIP,
      featuredCampaign: DEFAULT_FEATURED_CAMPAIGN,
      newArrivals: [],
      collectionShowcase: null,
      bestSellers: [],
      journalPreview: [],
      communitySpotlight: [],
    };
  }

  try {
    const supabase = await createSupabaseServerClient();

    const [
      settingsRes,
      newArrivalsRes,
      bestSellersRes,
      featuredCollectionRes,
      articlesRes,
      communityRes,
    ] = await Promise.all([
      supabase
        .from("site_settings")
        .select("key, value")
        .in("key", ["hero", "brand", "editorial_strip", "featured_campaign"])
        .eq("is_public", true),
      supabase
        .from("products")
        .select(
          "*, product_images(*), product_variants(stock_quantity, is_active)"
        )
        .eq("status", "active")
        .order("is_new_arrival", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("products")
        .select(
          "*, product_images(*), product_variants(stock_quantity, is_active)"
        )
        .eq("status", "active")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("collections")
        .select("*")
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("articles")
        .select("id, title, slug, excerpt, cover_image_url, published_at, scheduled_at, status, category_id, article_categories(name)")
        .in("status", ["published", "scheduled"])
        .order("published_at", { ascending: false })
        .limit(6),
      supabase
        .from("community_submissions")
        .select("*")
        .eq("status", "published")
        .order("is_spotlight", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(3),
    ]);

    const settingsMap = new Map<string, Record<string, unknown>>();
    for (const row of settingsRes.data ?? []) {
      if (row.key && row.value && typeof row.value === "object") {
        settingsMap.set(row.key, row.value as Record<string, unknown>);
      }
    }

    const heroRaw = settingsMap.get("hero") as Partial<HeroSettings> | undefined;
    const brandRaw = settingsMap.get("brand") as Partial<BrandSettings> | undefined;
    const campaignRaw = settingsMap.get("featured_campaign") as
      | Partial<FeaturedCampaignSettings>
      | undefined;
    const stripRaw = settingsMap.get("editorial_strip") as
      | { items?: EditorialStripItem[] }
      | undefined;

    let collectionShowcase: CollectionShowcaseData | null = null;
    if (featuredCollectionRes.data) {
      const col = featuredCollectionRes.data as Collection;
      const { data: colProds } = await supabase
        .from("collection_products")
        .select(
          "sort_order, products(*, product_images(*), product_variants(stock_quantity, is_active))"
        )
        .eq("collection_id", col.id)
        .order("sort_order", { ascending: true })
        .limit(3);

      const products = (colProds ?? [])
        .map((row) => row.products as unknown as RawProductJoin | null)
        .filter((p): p is RawProductJoin => Boolean(p && p.status === "active"))
        .map(mapProductToCard);

      collectionShowcase = {
        collection: col,
        products,
      };
    }

    const nowMs = Date.now();
    const journalPreview: JournalPreviewItem[] = (articlesRes.data ?? [])
      .filter((row) => {
        const art = row as unknown as Article;
        if (art.status === "published") return true;
        return Boolean(
          art.status === "scheduled" &&
            art.scheduled_at &&
            new Date(art.scheduled_at).getTime() <= nowMs
        );
      })
      .slice(0, 3)
      .map((row) => {
        const art = row as unknown as Article & {
          article_categories?: Pick<ArticleCategory, "name"> | null;
        };
        return {
          id: art.id,
          title: art.title,
          slug: art.slug,
          excerpt: art.excerpt,
          cover_image_url: art.cover_image_url,
          published_at: art.published_at ?? art.scheduled_at ?? art.created_at,
          category_name: art.article_categories?.name ?? null,
        };
      });

    // Rank Best Sellers from completed/paid order_items when available
    const featuredCandidates = (bestSellersRes.data ?? []) as RawProductJoin[];
    const salesScore = new Map<string, number>();
    const { data: paidOrderItems } = await supabase
      .from("order_items")
      .select("product_id, quantity, orders!inner(status)")
      .in("orders.status", ["paid", "processing", "shipped", "completed"])
      .limit(200);

    for (const row of paidOrderItems ?? []) {
      const pid = (row as { product_id?: string | null; quantity?: number }).product_id;
      const qty = Number((row as { quantity?: number }).quantity ?? 0);
      if (pid) {
        salesScore.set(pid, (salesScore.get(pid) ?? 0) + qty);
      }
    }

    const bestSellers = featuredCandidates
      .slice()
      .sort((a, b) => {
        const diff = (salesScore.get(b.id) ?? 0) - (salesScore.get(a.id) ?? 0);
        if (diff !== 0) return diff;
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      })
      .slice(0, 4)
      .map(mapProductToCard);

    return {
      hero: {
        headline: heroRaw?.headline || DEFAULT_HERO.headline,
        subheadline: heroRaw?.subheadline || DEFAULT_HERO.subheadline,
        cta_label: heroRaw?.cta_label || DEFAULT_HERO.cta_label,
        cta_href: heroRaw?.cta_href || DEFAULT_HERO.cta_href,
        image_url: heroRaw?.image_url || "",
      },
      brand: {
        name: brandRaw?.name || DEFAULT_BRAND.name,
        tagline: brandRaw?.tagline || DEFAULT_BRAND.tagline,
        logo_url: brandRaw?.logo_url || "",
        whatsapp_number:
          brandRaw?.whatsapp_number || DEFAULT_BRAND.whatsapp_number,
        contact_email: brandRaw?.contact_email || "",
        instagram_url: brandRaw?.instagram_url || "",
      },
      editorialStrip:
        Array.isArray(stripRaw?.items) && stripRaw.items.length > 0
          ? stripRaw.items
          : DEFAULT_EDITORIAL_STRIP,
      featuredCampaign: {
        eyebrow: campaignRaw?.eyebrow || DEFAULT_FEATURED_CAMPAIGN.eyebrow,
        title: campaignRaw?.title || DEFAULT_FEATURED_CAMPAIGN.title,
        description:
          campaignRaw?.description || DEFAULT_FEATURED_CAMPAIGN.description,
        cta_label: campaignRaw?.cta_label || DEFAULT_FEATURED_CAMPAIGN.cta_label,
        cta_href: campaignRaw?.cta_href || DEFAULT_FEATURED_CAMPAIGN.cta_href,
        image_url: campaignRaw?.image_url || "",
      },
      newArrivals: ((newArrivalsRes.data ?? []) as RawProductJoin[]).map(
        mapProductToCard
      ),
      collectionShowcase,
      bestSellers,
      journalPreview,
      communitySpotlight: (communityRes.data ?? []) as CommunitySubmission[],
    };
  } catch {
    return {
      hero: DEFAULT_HERO,
      brand: DEFAULT_BRAND,
      editorialStrip: DEFAULT_EDITORIAL_STRIP,
      featuredCampaign: DEFAULT_FEATURED_CAMPAIGN,
      newArrivals: [],
      collectionShowcase: null,
      bestSellers: [],
      journalPreview: [],
      communitySpotlight: [],
    };
  }
}
