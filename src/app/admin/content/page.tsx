import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Content CMS",
};

export default async function AdminContentHubPage() {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          EDITORIAL &amp; COMMUNITY
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          CONTENT CMS
        </h1>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Manage BELOKIRI® Journal publications, Lookbook campaigns, and Community
          submissions.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Link
          href="/admin/content/journal"
          className="group border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col justify-between gap-6 hover:border-white transition-colors"
        >
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
              JOURNAL-001
            </p>
            <h2 className="mt-2 font-display text-3xl uppercase text-white group-hover:text-[#C92828]">
              JOURNAL ARTICLES
            </h2>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Draft, schedule, and publish articles across 7 editorial categories.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white">
            <span>MANAGE JOURNAL</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/admin/content/lookbooks"
          className="group border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col justify-between gap-6 hover:border-white transition-colors"
        >
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
              LOOKBOOK-001
            </p>
            <h2 className="mt-2 font-display text-3xl uppercase text-white group-hover:text-[#C92828]">
              LOOKBOOKS
            </h2>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Create campaign galleries linked to collections and featured products.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white">
            <span>MANAGE LOOKBOOKS</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/admin/content/community"
          className="group border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col justify-between gap-6 hover:border-white transition-colors"
        >
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
              COMMUNITY-001
            </p>
            <h2 className="mt-2 font-display text-3xl uppercase text-white group-hover:text-[#C92828]">
              MODERATION
            </h2>
            <p className="mt-2 text-xs text-[#A3A3A3]">
              Review artwork submissions, approve/reject, and select Spotlight works.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white">
            <span>MODERATE SUBMISSIONS</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      </div>

      {ctx.role === "SUPER_ADMIN" ? (
        <div>
          <Link
            href="/admin/settings"
            className="inline-flex min-h-[44px] items-center border border-white/40 px-5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
          >
            EDIT HOMEPAGE HERO &amp; CAMPAIGN SETTINGS
          </Link>
        </div>
      ) : null}
    </div>
  );
}
