import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { getSiteSettingValue } from "@/services/public-storefront.service";

interface PolicyEntry {
  title: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

const DEFAULT_POLICIES: Record<string, PolicyEntry> = {
  shipping: {
    title: "SHIPPING POLICY",
    summary: "Order processing, courier dispatch, and tracking procedures for BELOKIRI® orders.",
    sections: [
      {
        heading: "Processing & Dispatch",
        body: "Orders are processed once payment is confirmed. Tracking numbers (resi) are updated by our team and viewable via the Order Tracking page.",
      },
      {
        heading: "Shipping Coverage",
        body: "Domestic shipping across Indonesia via selected courier services entered at checkout.",
      },
    ],
  },
  returns: {
    title: "RETURN & EXCHANGE POLICY",
    summary: "Guidelines for defective items, wrong variants, and return verification.",
    sections: [
      {
        heading: "Eligibility",
        body: "Returns or exchanges are accepted for manufacturing defects or wrong item/size shipped, reported with unboxing evidence after delivery.",
      },
      {
        heading: "Condition",
        body: "Returned garments must remain unworn, unwashed, and include original tags and packaging.",
      },
    ],
  },
  privacy: {
    title: "PRIVACY POLICY",
    summary: "How BELOKIRI® handles customer contact, shipping, and account data.",
    sections: [
      {
        heading: "Data Usage",
        body: "Customer name, WhatsApp number, email, and delivery address are collected strictly for order fulfillment, customer support, and tracking.",
      },
      {
        heading: "Data Protection",
        body: "Customer records are protected by Supabase Row Level Security and are never sold or publicly exposed.",
      },
    ],
  },
  terms: {
    title: "TERMS & CONDITIONS",
    summary: "Terms governing purchases, pricing, and creative submissions on BELOKIRI®.",
    sections: [
      {
        heading: "Pricing & Stock",
        body: "All order totals and variant stock availability are verified server-side at checkout. Unpaid orders may be cancelled if payment is not completed.",
      },
      {
        heading: "Community Submissions",
        body: "Submitted creative artworks remain subject to editorial moderation prior to public display.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = DEFAULT_POLICIES[slug];
  return {
    title: entry ? entry.title : "Policy",
  };
}

async function PolicyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallback = DEFAULT_POLICIES[slug];
  if (!fallback) {
    notFound();
  }

  const stored = await getSiteSettingValue<Record<string, unknown>>(
    `policy_${slug}`,
    fallback as unknown as Record<string, unknown>
  );

  const title = typeof stored.title === "string" ? stored.title : fallback.title;
  const summary =
    typeof stored.summary === "string" ? stored.summary : fallback.summary;
  const sections = Array.isArray(stored.sections)
    ? (stored.sections as PolicyEntry["sections"])
    : fallback.sections;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-8 sm:py-20">
      <Badge variant="outline" className="mb-4">
        OFFICIAL POLICY
      </Badge>
      <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
        {title}
      </h1>
      <p className="mt-4 text-base text-[#D4D4D4]">{summary}</p>

      <div className="mt-10 flex flex-col gap-6 border-t border-[#2A2A2A] pt-8">
        {sections.map((sec) => (
          <section
            key={sec.heading}
            className="border border-[#2A2A2A] bg-[#121212] p-6"
          >
            <h2 className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-[#C92828]">
              {sec.heading}
            </h2>
            <p className="mt-2.5 text-sm text-[#D4D4D4] leading-relaxed">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center border border-white/30 px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808]"
        >
          BACK TO HOME
        </Link>
      </div>
    </div>
  );
}

export default function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-20 sm:px-8 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Loading policy...
        </div>
      }
    >
      <PolicyContent params={params} />
    </Suspense>
  );
}
