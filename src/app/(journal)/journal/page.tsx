import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { getPublicJournalListing } from "@/services/creative.service";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "BELOKIRI® Journal — Culture, Art, Music, Street, Opinion, Stories & Creative Ideas.",
};

async function JournalListingContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCat = params.category?.trim() ?? "";
  const query = params.q?.trim() ?? "";

  const data = await getPublicJournalListing({
    category: activeCat,
    q: query,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            PUBLICATION // EDITORIAL
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            BELOKIRI JOURNAL
          </h1>
        </div>

        <search>
          <form action="/journal" method="GET" className="flex gap-2">
            {activeCat ? (
              <input type="hidden" name="category" value={activeCat} />
            ) : null}
            <label htmlFor="journal-search-q" className="visually-hidden">
              Search journal articles
            </label>
            <input
              id="journal-search-q"
              name="q"
              type="search"
              defaultValue={query}
              enterKeyHint="search"
              placeholder="Search articles..."
              className="border border-[#2A2A2A] bg-[#121212] px-3.5 py-2 text-base text-white placeholder:text-[#737373] focus:border-white"
            />
            <button
              type="submit"
              className="min-h-[48px] bg-[#C92828] px-5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#A81F1F] cursor-pointer"
            >
              SEARCH
            </button>
          </form>
        </search>
      </div>

      {/* Category Filter Strip */}
      <nav aria-label="Journal categories" className="mb-10 flex flex-wrap gap-2">
        <Link
          href={query ? `/journal?q=${encodeURIComponent(query)}` : "/journal"}
          aria-current={!activeCat ? "page" : undefined}
          className={cn(
            "inline-flex min-h-[40px] items-center border px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] transition-colors",
            !activeCat
              ? "border-[#C92828] bg-[#C92828] text-white"
              : "border-[#2A2A2A] bg-[#121212] text-[#D4D4D4] hover:border-white"
          )}
        >
          ALL
        </Link>
        {data.categories.map((cat) => {
          const isSelected = activeCat.toLowerCase() === cat.slug.toLowerCase();
          const href = query
            ? `/journal?category=${encodeURIComponent(cat.slug)}&q=${encodeURIComponent(query)}`
            : `/journal?category=${encodeURIComponent(cat.slug)}`;
          return (
            <Link
              key={cat.id}
              href={href}
              aria-current={isSelected ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[40px] items-center border px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] transition-colors",
                isSelected
                  ? "border-[#C92828] bg-[#C92828] text-white"
                  : "border-[#2A2A2A] bg-[#121212] text-[#D4D4D4] hover:border-white"
              )}
            >
              {cat.name}
            </Link>
          );
        })}
      </nav>

      {/* Featured Article */}
      {data.featured ? (
        <article className="mb-12 grid gap-0 border border-[#2A2A2A] bg-[#121212] lg:grid-cols-12">
          <Link
            href={`/journal/${data.featured.slug}`}
            className="relative min-h-[280px] sm:min-h-[380px] lg:col-span-7 bg-[#1A1A1A] overflow-hidden"
          >
            {data.featured.cover_image_url ? (
              <Image
                src={data.featured.cover_image_url}
                alt={data.featured.title}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-4xl tracking-[0.12em] text-white/20">
                FEATURED ARTICLE
              </div>
            )}
          </Link>

          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="red">FEATURED</Badge>
                <Badge variant="outline">
                  {data.featured.category?.name ?? "CULTURE"}
                </Badge>
              </div>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl tracking-[0.04em] uppercase text-white">
                <Link
                  href={`/journal/${data.featured.slug}`}
                  className="hover:text-[#C92828] transition-colors"
                >
                  {data.featured.title}
                </Link>
              </h2>
              {data.featured.excerpt ? (
                <p className="mt-3 text-sm text-[#D4D4D4] leading-relaxed">
                  {data.featured.excerpt}
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#2A2A2A] pt-4 text-xs text-[#A3A3A3]">
              <span>By {data.featured.author_name}</span>
              <Link
                href={`/journal/${data.featured.slug}`}
                className="inline-flex items-center gap-1.5 font-heading font-bold uppercase tracking-[0.16em] text-white hover:text-[#C92828]"
              >
                <span>READ</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      ) : null}

      {/* Articles Grid */}
      {data.articles.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-3">
          {data.articles.map((article) => (
            <article
              key={article.id}
              className="group flex flex-col border border-[#2A2A2A] bg-[#121212]"
            >
              <Link
                href={`/journal/${article.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#1A1A1A]"
              >
                {article.cover_image_url ? (
                  <Image
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-2xl tracking-[0.14em] text-white/20">
                    JOURNAL
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Badge variant="red">
                      {article.category?.name ?? "CULTURE"}
                    </Badge>
                    {article.published_at ? (
                      <time dateTime={article.published_at} className="text-[#A3A3A3]">
                        {new Date(article.published_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    ) : null}
                  </div>
                  <h3 className="mt-3 font-display text-2xl tracking-[0.04em] uppercase text-white group-hover:text-[#C92828] transition-colors">
                    <Link href={`/journal/${article.slug}`}>{article.title}</Link>
                  </h3>
                  {article.excerpt ? (
                    <p className="mt-2 text-sm text-[#A3A3A3] line-clamp-2">
                      {article.excerpt}
                    </p>
                  ) : null}
                </div>
                <p className="mt-4 pt-3 border-t border-[#1F1F1F] text-xs text-[#A3A3A3]">
                  By {article.author_name}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
            No published journal articles match your filter yet.
          </p>
        </div>
      )}
    </div>
  );
}

export default function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading journal...
        </div>
      }
    >
      <JournalListingContent searchParams={searchParams} />
    </Suspense>
  );
}
