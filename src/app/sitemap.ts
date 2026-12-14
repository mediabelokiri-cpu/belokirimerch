import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl, isSupabaseConfigured, requireSupabasePublicEnv } from "@/config/env";
import { POLICY_LINKS } from "@/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl().replace(/\/+$/, "");

  const staticPaths = [
    "/",
    "/shop",
    "/collections",
    "/journal",
    "/lookbook",
    "/community",
    "/about",
    "/tracking",
    ...POLICY_LINKS.map((p) => p.href),
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path, index) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: index === 0 ? "daily" : "weekly",
    priority: index === 0 ? 1.0 : 0.7,
  }));

  if (!isSupabaseConfigured()) {
    return entries;
  }

  try {
    const { url, anonKey } = requireSupabasePublicEnv();
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const [{ data: products }, { data: collections }, { data: articles }, { data: lookbooks }] =
      await Promise.all([
        supabase
          .from("products")
          .select("slug, updated_at")
          .eq("status", "active")
          .limit(500),
        supabase
          .from("collections")
          .select("slug, updated_at")
          .eq("is_active", true)
          .limit(200),
        supabase
          .from("articles")
          .select("slug, updated_at")
          .eq("status", "published")
          .limit(500),
        supabase
          .from("lookbooks")
          .select("slug, updated_at")
          .eq("is_published", true)
          .limit(200),
      ]);

    for (const p of products ?? []) {
      entries.push({
        url: `${baseUrl}/product/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
        changeFrequency: "daily",
        priority: 0.9,
      });
    }

    for (const c of collections ?? []) {
      entries.push({
        url: `${baseUrl}/collections/${c.slug}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const a of articles ?? []) {
      entries.push({
        url: `${baseUrl}/journal/${a.slug}`,
        lastModified: a.updated_at ? new Date(a.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }

    for (const l of lookbooks ?? []) {
      entries.push({
        url: `${baseUrl}/lookbook/${l.slug}`,
        lastModified: l.updated_at ? new Date(l.updated_at) : undefined,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // Return static routes if Supabase is unreachable during build
  }

  return entries;
}
