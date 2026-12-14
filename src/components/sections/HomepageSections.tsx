import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/Badge";
import type {
  CollectionShowcaseData,
  EditorialStripItem,
  FeaturedCampaignSettings,
  HeroSettings,
  JournalPreviewItem,
  StoreProductCardItem,
} from "@/services/public-storefront.service";
import type { CommunitySubmission } from "@/types/database";

/* Section 2 — Hero Banner */
export function HeroBanner({ hero }: { hero: HeroSettings }) {
  return (
    <section
      aria-label="Hero campaign"
      className="relative min-h-[74svh] flex items-end border-b border-[#2A2A2A] bg-[#080808] overflow-hidden"
    >
      {hero.image_url ? (
        <Image
          src={hero.image_url}
          alt={hero.headline}
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(201,40,40,0.22),transparent_48%),linear-gradient(135deg,#080808_0%,#141414_55%,#080808_100%)]"
        />
      )}

      {/* High-contrast legibility scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
        <div className="max-w-3xl">
          <Badge variant="red" className="mb-5">
            BELOKIRI® // OFFICIAL DROP
          </Badge>

          <h1 className="font-display text-6xl sm:text-8xl lg:text-[7.5rem] leading-[0.88] tracking-[0.03em] uppercase text-white">
            {hero.headline}
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg text-[#E5E5E5] leading-relaxed">
            {hero.subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={hero.cta_href || "/shop"}
              className="inline-flex min-h-[52px] items-center gap-3 bg-[#C92828] px-8 py-3.5 font-heading text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-[#A81F1F] transition-colors"
            >
              <span>{hero.cta_label || "SHOP NOW"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/lookbook"
              className="inline-flex min-h-[52px] items-center border border-white/50 bg-[#080808]/60 px-7 py-3.5 font-heading text-sm font-bold uppercase tracking-[0.2em] text-white hover:border-white hover:bg-white hover:text-[#080808] transition-colors"
            >
              LOOKBOOK
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Section 3 — Editorial Strip */
export function EditorialStrip({ items }: { items: EditorialStripItem[] }) {
  return (
    <section
      aria-label="Editorial highlights"
      className="border-b border-[#2A2A2A] bg-[#080808]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2A2A2A]">
        {items.slice(0, 4).map((item, idx) => (
          <Link
            key={`${item.title}-${idx}`}
            href={item.href || "/shop"}
            className="group relative flex flex-col justify-between gap-4 p-6 hover:bg-[#121212] transition-colors"
          >
            {item.image_url ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#2A2A2A]">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                />
              </div>
            ) : null}

            <div>
              <p className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-[#C92828]">
                {item.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-2xl tracking-[0.06em] uppercase text-white group-hover:text-[#C92828] transition-colors">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs text-[#A3A3A3] leading-relaxed">
                {item.caption}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* Shared Product Grid Section (Section 4 New Arrivals & Section 7 Best Sellers) */
export function ProductShowcaseSection({
  id,
  eyebrow,
  title,
  ctaLabel,
  ctaHref,
  products,
  emptyMessage,
}: {
  id: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  products: StoreProductCardItem[];
  emptyMessage: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className="border-b border-[#2A2A2A] bg-[#080808] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
              {eyebrow}
            </p>
            <h2
              id={id}
              className="mt-1 font-display text-4xl sm:text-5xl tracking-[0.06em] uppercase text-white"
            >
              {title}
            </h2>
          </div>

          <Link
            href={ctaHref}
            className="inline-flex min-h-[44px] items-center gap-2 border border-white/30 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-[#C92828] hover:bg-[#C92828] transition-colors"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-10 text-center">
            <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
              {emptyMessage}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/* Section 5 — Collection Showcase (Asymmetrical Editorial Layout) */
export function CollectionShowcaseSection({
  showcase,
}: {
  showcase: CollectionShowcaseData | null;
}) {
  const collection = showcase?.collection;
  const title = collection?.title ?? "SEASONAL ARCHIVE";
  const description =
    collection?.description ??
    "Asymmetrical silhouettes, industrial typography, and limited-run dark streetwear collections.";
  const href = collection ? `/collections/${collection.slug}` : "/collections";

  return (
    <section
      aria-labelledby="collection-showcase-heading"
      className="border-b border-[#2A2A2A] bg-[#080808] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-stretch">
          {/* Large Campaign Image (7 cols) */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] border border-[#2A2A2A] bg-[#121212] overflow-hidden">
            {collection?.cover_image_url ? (
              <Image
                src={collection.cover_image_url}
                alt={title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between p-8 bg-[linear-gradient(155deg,#121212_0%,#080808_65%,rgba(201,40,40,0.2)_100%)]">
                <Badge variant="red" className="self-start">
                  EDITORIAL COLLECTION
                </Badge>
                <div>
                  <p className="font-display text-6xl sm:text-7xl tracking-[0.06em] uppercase text-white/15">
                    BELOKIRI®
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Collection Copy & Related Preview (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
                COLLECTION SHOWCASE
              </p>
              <h2
                id="collection-showcase-heading"
                className="mt-2 font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white"
              >
                {title}
              </h2>
              <p className="mt-4 text-sm text-[#D4D4D4] leading-relaxed">
                {description}
              </p>

              {showcase && showcase.products.length > 0 ? (
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#2A2A2A] pt-6">
                  {showcase.products.map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/product/${prod.slug}`}
                      className="group block border border-[#2A2A2A] bg-white p-1.5"
                    >
                      <div className="relative aspect-square w-full bg-[#F5F5F5]">
                        {prod.primary_image_url ? (
                          <Image
                            src={prod.primary_image_url}
                            alt={prod.primary_image_alt}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <p className="mt-1.5 truncate font-heading text-[10px] font-bold uppercase text-[#080808] group-hover:text-[#C92828]">
                        {prod.name}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-8">
              <Link
                href={href}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-white px-6 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#080808] hover:bg-[#C92828] hover:text-white transition-colors"
              >
                <span>EXPLORE COLLECTION</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Section 6 — Featured Campaign */
export function FeaturedCampaignSection({
  campaign,
}: {
  campaign: FeaturedCampaignSettings;
}) {
  return (
    <section
      aria-labelledby="featured-campaign-heading"
      className="relative border-b border-[#2A2A2A] bg-[#121212] py-16 sm:py-24 overflow-hidden"
    >
      {campaign.image_url ? (
        <>
          <Image
            src={campaign.image_url}
            alt={campaign.title}
            fill
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-transparent"
          />
        </>
      ) : null}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <div className="max-w-2xl border-l-4 border-[#C92828] pl-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#C92828]">
            {campaign.eyebrow}
          </p>
          <h2
            id="featured-campaign-heading"
            className="mt-2 font-display text-4xl sm:text-6xl tracking-[0.05em] uppercase text-white"
          >
            {campaign.title}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#D4D4D4] leading-relaxed">
            {campaign.description}
          </p>
          <div className="mt-7">
            <Link
              href={campaign.cta_href || "/lookbook"}
              className="inline-flex min-h-[48px] items-center gap-2 bg-[#C92828] px-7 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F] transition-colors"
            >
              <span>{campaign.cta_label || "VIEW CAMPAIGN"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Section 8 — Journal Preview */
export function JournalPreviewSection({
  articles,
}: {
  articles: JournalPreviewItem[];
}) {
  return (
    <section
      aria-labelledby="journal-preview-heading"
      className="border-b border-[#2A2A2A] bg-[#080808] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
              EDITORIAL // PUBLICATION
            </p>
            <h2
              id="journal-preview-heading"
              className="mt-1 font-display text-4xl sm:text-5xl tracking-[0.06em] uppercase text-white"
            >
              BELOKIRI JOURNAL
            </h2>
          </div>

          <Link
            href="/journal"
            className="inline-flex min-h-[44px] items-center gap-2 border border-white/30 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808] transition-colors"
          >
            <span>READ ALL ARTICLES</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {articles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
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
                        {article.category_name ?? "CULTURE"}
                      </Badge>
                      {article.published_at ? (
                        <time
                          dateTime={article.published_at}
                          className="text-[#A3A3A3]"
                        >
                          {new Date(article.published_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </time>
                      ) : null}
                    </div>

                    <h3 className="mt-3 font-display text-2xl tracking-[0.04em] uppercase text-white group-hover:text-[#C92828] transition-colors">
                      <Link href={`/journal/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>
                    {article.excerpt ? (
                      <p className="mt-2 text-sm text-[#A3A3A3] line-clamp-2">
                        {article.excerpt}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-10 text-center">
            <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
              No published journal articles yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/* Section 9 — Community Spotlight */
export function CommunitySpotlightSection({
  submissions,
}: {
  submissions: CommunitySubmission[];
}) {
  return (
    <section
      aria-labelledby="community-spotlight-heading"
      className="bg-[#080808] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
              CREATIVE COLLABORATION
            </p>
            <h2
              id="community-spotlight-heading"
              className="mt-1 font-display text-4xl sm:text-5xl tracking-[0.06em] uppercase text-white"
            >
              COMMUNITY SPOTLIGHT
            </h2>
          </div>

          <Link
            href="/community"
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#C92828] px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F] transition-colors"
          >
            <span>SUBMIT WORK</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {submissions.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {submissions.map((item) => (
              <article
                key={item.id}
                className="border border-[#2A2A2A] bg-[#121212] p-5 flex flex-col gap-4"
              >
                {item.public_artwork_url ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#2A2A2A]">
                    <Image
                      src={item.public_artwork_url}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div>
                  <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#C92828]">
                    BY {item.submitter_name}
                  </p>
                  <h3 className="mt-1 font-display text-2xl tracking-[0.05em] uppercase text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#A3A3A3] line-clamp-3">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-[#2A2A2A] bg-[#121212] p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-3xl tracking-[0.06em] uppercase text-white">
                OPEN CALL FOR INDEPENDENT CREATORS
              </h3>
              <p className="mt-2 max-w-xl text-sm text-[#A3A3A3]">
                Submit visual art, photography, zines, or creative collaborations to be
                featured in the BELOKIRI® community archive.
              </p>
            </div>
            <Link
              href="/community"
              className="inline-flex min-h-[48px] shrink-0 items-center border border-white px-6 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#080808] transition-colors"
            >
              EXPLORE COMMUNITY
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
