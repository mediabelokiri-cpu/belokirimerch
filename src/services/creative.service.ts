import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoreProductCardItem } from "@/services/public-storefront.service";
import type {
  Article,
  ArticleCategory,
  Collection,
  CommunitySubmission,
  Lookbook,
  Product,
  ProductImage,
  ProductVariant,
  Profile,
} from "@/types/database";

export interface PublicArticleItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  is_featured: boolean;
  meta_title: string | null;
  meta_description: string | null;
  category: ArticleCategory | null;
  author_name: string | null;
}

export interface PublicLookbookDetail {
  lookbook: Lookbook;
  collection: Collection | null;
  relatedProducts: StoreProductCardItem[];
}

type RawArticle = Article & {
  article_categories?: ArticleCategory | null;
  profiles?: Pick<Profile, "full_name"> | null;
};

function isArticlePubliclyVisible(article: Article, nowMs: number): boolean {
  if (article.status === "published") return true;
  if (
    article.status === "scheduled" &&
    article.scheduled_at &&
    new Date(article.scheduled_at).getTime() <= nowMs
  ) {
    return true;
  }
  return false;
}

function mapArticle(row: RawArticle): PublicArticleItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    cover_image_url: row.cover_image_url,
    published_at: row.published_at ?? row.scheduled_at ?? row.created_at,
    scheduled_at: row.scheduled_at,
    is_featured: row.is_featured,
    meta_title: row.meta_title,
    meta_description: row.meta_description,
    category: row.article_categories ?? null,
    author_name: row.profiles?.full_name || "BELOKIRI® Editorial",
  };
}

export async function getPublicJournalListing(filters: {
  category?: string;
  q?: string;
}): Promise<{
  categories: ArticleCategory[];
  featured: PublicArticleItem | null;
  articles: PublicArticleItem[];
}> {
  if (!isSupabaseConfigured()) {
    return { categories: [], featured: null, articles: [] };
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: catData }, { data: artData }] = await Promise.all([
    supabase.from("article_categories").select("*").order("name", { ascending: true }),
    supabase
      .from("articles")
      .select("*, article_categories(*), profiles(full_name)")
      .in("status", ["published", "scheduled"])
      .order("published_at", { ascending: false }),
  ]);

  const nowMs = Date.now();
  const categories = (catData ?? []) as ArticleCategory[];
  const visible = ((artData ?? []) as RawArticle[])
    .filter((a) => isArticlePubliclyVisible(a, nowMs))
    .map(mapArticle);

  const catFilter = filters.category?.trim().toLowerCase() ?? "";
  const queryFilter = filters.q?.trim().toLowerCase() ?? "";

  const filtered = visible.filter((item) => {
    if (catFilter && (item.category?.slug ?? "").toLowerCase() !== catFilter) {
      return false;
    }
    if (queryFilter) {
      const hay = `${item.title} ${item.excerpt} ${item.content}`.toLowerCase();
      if (!hay.includes(queryFilter)) return false;
    }
    return true;
  });

  const featured =
    filtered.find((a) => a.is_featured) ?? (filtered.length > 0 ? filtered[0] : null);

  return {
    categories,
    featured,
    articles: filtered,
  };
}

export async function getPublicArticleBySlug(slug: string): Promise<{
  article: PublicArticleItem;
  related: PublicArticleItem[];
} | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("articles")
    .select("*, article_categories(*), profiles(full_name)")
    .eq("slug", slug)
    .in("status", ["published", "scheduled"])
    .maybeSingle();

  if (!data) return null;
  const raw = data as RawArticle;
  if (!isArticlePubliclyVisible(raw, Date.now())) {
    return null;
  }

  const article = mapArticle(raw);

  const { data: relatedData } = await supabase
    .from("articles")
    .select("*, article_categories(*), profiles(full_name)")
    .in("status", ["published", "scheduled"])
    .neq("id", article.id)
    .order("published_at", { ascending: false })
    .limit(6);

  const nowMs = Date.now();
  const related = ((relatedData ?? []) as RawArticle[])
    .filter((a) => isArticlePubliclyVisible(a, nowMs))
    .sort((a, b) => {
      const aSame = a.category_id === raw.category_id ? 1 : 0;
      const bSame = b.category_id === raw.category_id ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, 3)
    .map(mapArticle);

  return { article, related };
}

export async function getPublicLookbooks(): Promise<
  Array<Lookbook & { collections?: Pick<Collection, "title" | "slug"> | null }>
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("lookbooks")
    .select("*, collections(title, slug)")
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false });

  return (data ?? []) as Array<
    Lookbook & { collections?: Pick<Collection, "title" | "slug"> | null }
  >;
}

export async function getPublicLookbookBySlug(
  slug: string
): Promise<PublicLookbookDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("lookbooks")
    .select("*, collections(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!data) return null;

  const lookbook = data as Lookbook & { collections?: Collection | null };
  let relatedProducts: StoreProductCardItem[] = [];

  if (lookbook.related_product_ids && lookbook.related_product_ids.length > 0) {
    const { data: prodRows } = await supabase
      .from("products")
      .select("*, product_images(*), product_variants(stock_quantity, is_active)")
      .in("id", lookbook.related_product_ids)
      .eq("status", "active");

    type RawProd = Product & {
      product_images?: ProductImage[];
      product_variants?: Pick<ProductVariant, "stock_quantity" | "is_active">[];
    };

    relatedProducts = ((prodRows ?? []) as RawProd[]).map((p) => {
      const imgs = (p.product_images ?? []).slice().sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return a.sort_order - b.sort_order;
      });
      const stock = (p.product_variants ?? [])
        .filter((v) => v.is_active)
        .reduce((s, v) => s + Math.max(0, v.stock_quantity), 0);

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        base_price: Number(p.base_price),
        discount_price:
          p.discount_price !== null ? Number(p.discount_price) : null,
        is_new_arrival: p.is_new_arrival,
        is_featured: p.is_featured,
        primary_image_url: imgs[0]?.image_url ?? null,
        primary_image_alt: imgs[0]?.alt_text || p.name,
        total_stock: stock,
      };
    });
  }

  return {
    lookbook,
    collection: lookbook.collections ?? null,
    relatedProducts,
  };
}

export async function getPublishedCommunitySubmissions(): Promise<
  CommunitySubmission[]
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("community_submissions")
    .select("*")
    .eq("status", "published")
    .order("is_spotlight", { ascending: false })
    .order("published_at", { ascending: false });

  return (data ?? []) as CommunitySubmission[];
}
