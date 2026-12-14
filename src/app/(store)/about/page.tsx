import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/config/site";
import { Badge } from "@/components/ui/Badge";
import { getSiteSettingValue } from "@/services/public-storefront.service";

export const metadata: Metadata = {
  title: "About",
  description: "BELOKIRI® — Independent Dark Streetwear & Creative Culture Platform.",
};

interface AboutSettings extends Record<string, unknown> {
  headline: string;
  lead: string;
  body: string;
}

const DEFAULT_ABOUT: AboutSettings = {
  headline: "MELAWAN SEPERLUNYA, JUALAN SELAMANYA.",
  lead: "BELOKIRI® is an independent streetwear brand and creative culture platform born for students, artists, and critical minds.",
  body: "We combine small-batch experimental apparel with an open publication Journal and moderated Community platform—uniting dark editorial fashion with sharp satirical perspective.",
};

async function AboutContent() {
  const about = await getSiteSettingValue<AboutSettings>("about", DEFAULT_ABOUT);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-8 sm:py-20">
      <Badge variant="red" className="mb-5">
        BRAND MANIFESTO
      </Badge>

      <h1 className="font-display text-5xl sm:text-7xl tracking-[0.04em] uppercase leading-[0.92] text-white">
        {about.headline}
      </h1>

      <p className="mt-6 text-lg sm:text-xl text-[#E5E5E5] leading-relaxed">
        {about.lead}
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
            01 // E-COMMERCE
          </p>
          <h2 className="mt-2 font-display text-2xl tracking-[0.06em] uppercase">
            INDEPENDENT STREETWEAR
          </h2>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            Limited drops and dark editorial silhouettes produced with tracked variant stock.
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
            02 // JOURNAL
          </p>
          <h2 className="mt-2 font-display text-2xl tracking-[0.06em] uppercase">
            CREATIVE PUBLICATION
          </h2>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            Culture, art, music, street stories, opinions, and experimental ideas.
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C92828]">
            03 // COMMUNITY
          </p>
          <h2 className="mt-2 font-display text-2xl tracking-[0.06em] uppercase">
            OPEN COLLABORATION
          </h2>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            A moderated showcase space for underground creators and visual artists.
          </p>
        </div>
      </div>

      <div className="mt-10 border-l-4 border-[#C92828] bg-[#121212] p-6 sm:p-8">
        <p className="text-sm sm:text-base text-[#D4D4D4] leading-relaxed">
          {about.body}
        </p>
        <p className="mt-4 font-heading text-xs uppercase tracking-[0.18em] text-[#A3A3A3]">
          {BRAND.name} — RED / BLACK / WHITE
        </p>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/shop"
          className="inline-flex min-h-[48px] items-center gap-2 bg-[#C92828] px-7 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
        >
          <span>EXPLORE SHOP</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/community"
          className="inline-flex min-h-[48px] items-center border border-white/40 px-7 py-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808]"
        >
          JOIN COMMUNITY
        </Link>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading about...
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
