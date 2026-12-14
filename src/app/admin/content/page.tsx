import type { Metadata } from "next";
import Link from "next/link";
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
          Full Journal CRUD, Lookbook Campaign Builder, and Community Submission Moderation
          are scheduled in Phase 5 — Creative Platform.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
            PHASE 5 // JOURNAL-001
          </p>
          <h2 className="mt-2 font-display text-2xl uppercase">JOURNAL ARTICLES</h2>
          <p className="mt-2 text-xs text-[#A3A3A3]">
            Draft, schedule, and publish articles across all 7 BELOKIRI® categories.
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
            PHASE 5 // LOOKBOOK-001
          </p>
          <h2 className="mt-2 font-display text-2xl uppercase">LOOKBOOKS</h2>
          <p className="mt-2 text-xs text-[#A3A3A3]">
            Create visual campaign galleries linked to collections and products.
          </p>
        </div>

        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
            PHASE 5 // COMMUNITY-001
          </p>
          <h2 className="mt-2 font-display text-2xl uppercase">COMMUNITY MODERATION</h2>
          <p className="mt-2 text-xs text-[#A3A3A3]">
            Review, approve, spotlight, or reject community artwork submissions.
          </p>
        </div>
      </div>

      {ctx.role === "SUPER_ADMIN" ? (
        <div>
          <Link
            href="/admin/settings"
            className="inline-flex min-h-[44px] items-center border border-white/40 px-5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
          >
            EDIT HOMEPAGE CAMPAIGN &amp; HERO SETTINGS
          </Link>
        </div>
      ) : null}
    </div>
  );
}
