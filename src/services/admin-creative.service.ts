import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  Article,
  ArticleCategory,
  Collection,
  CommunitySubmission,
  Lookbook,
  Product,
} from "@/types/database";

export async function getAdminJournalData() {
  const admin = createSupabaseAdminClient();
  const [{ data: articles }, { data: categories }] = await Promise.all([
    admin
      .from("articles")
      .select("*, article_categories(name)")
      .order("created_at", { ascending: false }),
    admin.from("article_categories").select("*").order("name", { ascending: true }),
  ]);

  return {
    articles: (articles ?? []) as Array<
      Article & { article_categories?: { name: string } | null }
    >,
    categories: (categories ?? []) as ArticleCategory[],
  };
}

export async function getAdminArticleById(id: string) {
  const admin = createSupabaseAdminClient();
  const [{ data: article }, { data: categories }] = await Promise.all([
    admin.from("articles").select("*").eq("id", id).maybeSingle(),
    admin.from("article_categories").select("*").order("name", { ascending: true }),
  ]);

  if (!article) return null;
  return {
    article: article as Article,
    categories: (categories ?? []) as ArticleCategory[],
  };
}

export async function getAdminLookbooksData() {
  const admin = createSupabaseAdminClient();
  const [{ data: lookbooks }, { data: collections }, { data: products }] =
    await Promise.all([
      admin
        .from("lookbooks")
        .select("*, collections(title)")
        .order("created_at", { ascending: false }),
      admin.from("collections").select("*").order("title", { ascending: true }),
      admin
        .from("products")
        .select("id, name, status")
        .order("name", { ascending: true }),
    ]);

  return {
    lookbooks: (lookbooks ?? []) as Array<
      Lookbook & { collections?: { title: string } | null }
    >,
    collections: (collections ?? []) as Collection[],
    products: (products ?? []) as Array<Pick<Product, "id" | "name" | "status">>,
  };
}

export async function getAdminLookbookById(id: string) {
  const admin = createSupabaseAdminClient();
  const [{ data: lookbook }, { data: collections }, { data: products }] =
    await Promise.all([
      admin.from("lookbooks").select("*").eq("id", id).maybeSingle(),
      admin.from("collections").select("*").order("title", { ascending: true }),
      admin
        .from("products")
        .select("id, name, status")
        .order("name", { ascending: true }),
    ]);

  if (!lookbook) return null;
  return {
    lookbook: lookbook as Lookbook,
    collections: (collections ?? []) as Collection[],
    products: (products ?? []) as Array<Pick<Product, "id" | "name" | "status">>,
  };
}

export async function getAdminCommunitySubmissions(statusFilter?: string) {
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("community_submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data } = await query;
  const rows = (data ?? []) as CommunitySubmission[];

  const enriched = await Promise.all(
    rows.map(async (sub) => {
      let previewSignedUrl: string | null = sub.public_artwork_url;
      if (!previewSignedUrl && sub.artwork_path) {
        const { data: signed } = await admin.storage
          .from("community-submissions")
          .createSignedUrl(sub.artwork_path, 60 * 15);
        previewSignedUrl = signed?.signedUrl ?? null;
      }
      return { ...sub, previewSignedUrl };
    })
  );

  return enriched;
}
