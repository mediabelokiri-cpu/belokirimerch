import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { getAdminJournalData } from "@/services/admin-creative.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Manage Journal",
};

export default async function AdminJournalListPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const { articles } = await getAdminJournalData();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            JOURNAL-001
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            JOURNAL ARTICLES ({articles.length})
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
            href="/admin/content/journal/new"
            className="inline-flex min-h-[44px] items-center bg-[#C92828] px-5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            + NEW ARTICLE
          </Link>
        </div>
      </div>

      {articles.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Journal articles table"
          className="overflow-x-auto border border-[#2A2A2A] bg-[#121212] p-4"
        >
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-3 pr-4">Title</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-[#1A1A1A]">
                  <td className="py-3 pr-4 font-semibold text-white">
                    {a.title}
                  </td>
                  <td className="py-3 pr-4 text-[#D4D4D4]">
                    {a.article_categories?.name ?? "-"}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={a.status === "published" ? "white" : "outline"}>
                      {a.status}
                    </Badge>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#A3A3A3]">
                    {new Date(a.created_at).toLocaleDateString("en-US")}
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/content/journal/${a.id}`}
                      className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828] hover:underline"
                    >
                      EDIT
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No articles created yet.</p>
        </div>
      )}
    </div>
  );
}
