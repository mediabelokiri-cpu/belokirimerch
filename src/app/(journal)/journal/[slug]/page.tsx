import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { getPublicArticleBySlug } from "@/services/creative.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicArticleBySlug(slug);
  if (!data) return { title: "Article" };

  return {
    title: data.article.meta_title || data.article.title,
    description:
      data.article.meta_description || data.article.excerpt.slice(0, 155),
    openGraph: data.article.cover_image_url
      ? { images: [data.article.cover_image_url] }
      : undefined,
  };
}

async function ArticleDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicArticleBySlug(slug);
  if (!data) {
    notFound();
  }

  const { article, related } = data;

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-6 flex flex-wrap items-center gap-3 text-xs">
        <Link
          href="/journal"
          className="font-heading font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          JOURNAL
        </Link>
        <span className="text-[#525252]">/</span>
        <Badge variant="red">{article.category?.name ?? "CULTURE"}</Badge>
        {article.published_at ? (
          <time dateTime={article.published_at} className="text-[#A3A3A3]">
            {new Date(article.published_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        ) : null}
      </div>

      <h1 className="font-display text-5xl sm:text-7xl tracking-[0.04em] uppercase leading-[0.94] text-white">
        {article.title}
      </h1>

      <p className="mt-4 font-heading text-xs uppercase tracking-[0.18em] text-[#A3A3A3]">
        WRITTEN BY <span className="text-white">{article.author_name}</span>
      </p>

      {article.cover_image_url ? (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden border border-[#2A2A2A] bg-[#121212]">
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      ) : null}

      {article.excerpt ? (
        <p className="mt-8 border-l-4 border-[#C92828] pl-5 text-lg text-[#E5E5E5] leading-relaxed">
          {article.excerpt}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-5 text-base text-[#D4D4D4] leading-relaxed whitespace-pre-line">
        {article.content}
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-articles-heading"
          className="mt-16 border-t border-[#2A2A2A] pt-12"
        >
          <h2
            id="related-articles-heading"
            className="mb-6 font-display text-3xl tracking-[0.06em] uppercase text-white"
          >
            RELATED ARTICLES
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.id}
                href={`/journal/${rel.slug}`}
                className="group border border-[#2A2A2A] bg-[#121212] p-5 hover:border-white transition-colors"
              >
                <Badge variant="outline" className="mb-2">
                  {rel.category?.name ?? "CULTURE"}
                </Badge>
                <h3 className="font-display text-2xl tracking-[0.04em] uppercase text-white group-hover:text-[#C92828]">
                  {rel.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading article...
        </div>
      }
    >
      <ArticleDetailContent params={params} />
    </Suspense>
  );
}
