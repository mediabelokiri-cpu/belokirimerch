import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getActiveCollections } from "@/services/catalog.service";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore BELOKIRI® seasonal dark streetwear collections.",
};

async function CollectionsListContent() {
  const collections = await getActiveCollections();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-10 border-b border-[#2A2A2A] pb-6">
        <Badge variant="red" className="mb-3">
          SEASONAL ARCHIVE
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          COLLECTIONS
        </h1>
      </div>

      {collections.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2">
          {collections.map((col) => (
            <article
              key={col.id}
              className="group flex flex-col border border-[#2A2A2A] bg-[#121212]"
            >
              <Link
                href={`/collections/${col.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#1A1A1A]"
              >
                {col.cover_image_url ? (
                  <Image
                    src={col.cover_image_url}
                    alt={col.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-4xl tracking-[0.12em] text-white/20">
                    {col.title}
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-3xl tracking-[0.05em] uppercase text-white group-hover:text-[#C92828] transition-colors">
                    <Link href={`/collections/${col.slug}`}>{col.title}</Link>
                  </h2>
                  {col.description ? (
                    <p className="mt-2 text-sm text-[#A3A3A3] line-clamp-3">
                      {col.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6">
                  <Link
                    href={`/collections/${col.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 bg-white px-5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#080808] hover:bg-[#C92828] hover:text-white transition-colors"
                  >
                    <span>EXPLORE COLLECTION</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="font-heading text-sm uppercase tracking-[0.18em] text-[#D4D4D4]">
            No active collections published yet.
          </p>
        </div>
      )}
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading collections...
        </div>
      }
    >
      <CollectionsListContent />
    </Suspense>
  );
}
