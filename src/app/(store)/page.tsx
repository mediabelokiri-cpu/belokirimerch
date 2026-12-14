import { Suspense } from "react";
import {
  CollectionShowcaseSection,
  CommunitySpotlightSection,
  EditorialStrip,
  FeaturedCampaignSection,
  HeroBanner,
  JournalPreviewSection,
  ProductShowcaseSection,
} from "@/components/sections/HomepageSections";
import { getPublicHomepageData } from "@/services/public-storefront.service";

async function HomepageContent() {
  const data = await getPublicHomepageData();

  return (
    <>
      <HeroBanner hero={data.hero} />

      <EditorialStrip items={data.editorialStrip} />

      <ProductShowcaseSection
        id="new-arrivals-heading"
        eyebrow="LATEST DROP"
        title="NEW ARRIVALS"
        ctaLabel="VIEW ALL PRODUCTS"
        ctaHref="/shop"
        products={data.newArrivals}
        emptyMessage="No active products published yet. Add products via Admin Dashboard in Phase 4."
      />

      <CollectionShowcaseSection showcase={data.collectionShowcase} />

      <FeaturedCampaignSection campaign={data.featuredCampaign} />

      <ProductShowcaseSection
        id="best-sellers-heading"
        eyebrow="MOST WANTED"
        title="BEST SELLERS"
        ctaLabel="SHOP ALL"
        ctaHref="/shop"
        products={data.bestSellers}
        emptyMessage="Best-selling pieces will appear here once active products and orders are recorded."
      />

      <JournalPreviewSection articles={data.journalPreview} />

      <CommunitySpotlightSection submissions={data.communitySpotlight} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading BELOKIRI®...
        </div>
      }
    >
      <HomepageContent />
    </Suspense>
  );
}
