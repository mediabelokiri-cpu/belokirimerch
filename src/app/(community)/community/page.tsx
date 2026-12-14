import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { CommunitySubmissionForm } from "@/components/creative/CommunitySubmissionForm";
import { Badge } from "@/components/ui/Badge";
import { getPublishedCommunitySubmissions } from "@/services/creative.service";

export const metadata: Metadata = {
  title: "Community",
  description:
    "BELOKIRI® Creative Community — Spotlight works, creative collaborations, and open submissions.",
};

async function CommunityContent() {
  const submissions = await getPublishedCommunitySubmissions();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-12 border-b border-[#2A2A2A] pb-8">
        <Badge variant="red" className="mb-3">
          CREATIVE COLLABORATION
        </Badge>
        <h1 className="font-display text-5xl sm:text-7xl tracking-[0.04em] uppercase text-white">
          BELOKIRI COMMUNITY
        </h1>
        <p className="mt-4 max-w-2xl text-base text-[#D4D4D4] leading-relaxed">
          An open creative space for illustrators, photographers, musicians, zine
          makers, and student collectives. Submit artwork or collaboration concepts
          to be featured in our spotlight archive.
        </p>
      </div>

      {/* Published Showcase & Spotlight */}
      <section aria-labelledby="community-archive-heading" className="mb-16">
        <h2
          id="community-archive-heading"
          className="mb-6 font-display text-3xl sm:text-4xl tracking-[0.06em] uppercase text-white"
        >
          COMMUNITY SPOTLIGHT &amp; ARCHIVE
        </h2>

        {submissions.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {submissions.map((item) => (
              <article
                key={item.id}
                className="flex flex-col border border-[#2A2A2A] bg-[#121212] p-5 gap-4"
              >
                {item.public_artwork_url ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#2A2A2A] bg-[#080808]">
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828]">
                      BY {item.submitter_name}
                    </span>
                    {item.is_spotlight ? <Badge variant="red">SPOTLIGHT</Badge> : null}
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl tracking-[0.04em] uppercase text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#A3A3A3] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-10 text-center">
            <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
              Be the first creator featured in the BELOKIRI® community archive.
            </p>
          </div>
        )}
      </section>

      {/* Open Submission Form */}
      <section className="max-w-3xl">
        <CommunitySubmissionForm />
      </section>
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading community...
        </div>
      }
    >
      <CommunityContent />
    </Suspense>
  );
}
