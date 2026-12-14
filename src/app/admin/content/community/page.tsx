import Link from "next/link";
import type { Metadata } from "next";
import { CommunityModerationCard } from "@/components/admin/AdminCreativeForms";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { getAdminCommunitySubmissions } from "@/services/admin-creative.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Community Moderation",
};

const STATUS_FILTERS = [
  { label: "ALL", value: "" },
  { label: "PENDING", value: "pending" },
  { label: "UNDER REVIEW", value: "under_review" },
  { label: "APPROVED", value: "approved" },
  { label: "PUBLISHED", value: "published" },
  { label: "REJECTED", value: "rejected" },
];

export default async function AdminCommunityModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const { status } = await searchParams;
  const submissions = await getAdminCommunitySubmissions(status);

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            COMMUNITY-001
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            COMMUNITY MODERATION ({submissions.length})
          </h1>
        </div>
        <Link
          href="/admin/content"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          CONTENT HUB
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => {
          const active = (status ?? "") === f.value;
          return (
            <Link
              key={f.label}
              href={
                f.value
                  ? `/admin/content/community?status=${f.value}`
                  : "/admin/content/community"
              }
              className={cn(
                "inline-flex min-h-[38px] items-center border px-3.5 font-heading text-xs font-bold uppercase tracking-[0.14em]",
                active
                  ? "border-[#C92828] bg-[#C92828] text-white"
                  : "border-[#2A2A2A] bg-[#121212] text-[#D4D4D4] hover:border-white"
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {submissions.length > 0 ? (
        <div className="flex flex-col gap-5">
          {submissions.map((sub) => (
            <CommunityModerationCard key={sub.id} submission={sub} />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">
            No community submissions in this status queue.
          </p>
        </div>
      )}
    </div>
  );
}
