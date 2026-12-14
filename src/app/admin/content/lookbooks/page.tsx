import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { getAdminLookbooksData } from "@/services/admin-creative.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Manage Lookbooks",
};

export default async function AdminLookbooksListPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const { lookbooks } = await getAdminLookbooksData();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            LOOKBOOK-001
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            LOOKBOOKS ({lookbooks.length})
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/content"
            className="inline-flex min-h-[44px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] hover:border-white"
          >
            CONTENT HUB
          </Link>
          <Link
            href="/admin/content/lookbooks/new"
            className="inline-flex min-h-[44px] items-center bg-[#C92828] px-5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            + NEW LOOKBOOK
          </Link>
        </div>
      </div>

      {lookbooks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {lookbooks.map((lb) => (
            <div
              key={lb.id}
              className="border border-[#2A2A2A] bg-[#121212] p-5 flex items-center justify-between gap-4"
            >
              <div>
                <h2 className="font-display text-2xl tracking-[0.04em] uppercase text-white">
                  {lb.title}
                </h2>
                <p className="text-xs text-[#A3A3A3]">
                  Collection: {lb.collections?.title ?? "None"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={lb.is_published ? "white" : "outline"}>
                  {lb.is_published ? "PUBLISHED" : "DRAFT"}
                </Badge>
                <Link
                  href={`/admin/content/lookbooks/${lb.id}`}
                  className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828] hover:underline"
                >
                  MANAGE
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No lookbook campaigns created yet.</p>
        </div>
      )}
    </div>
  );
}
