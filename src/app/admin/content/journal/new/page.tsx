import Link from "next/link";
import type { Metadata } from "next";
import { ArticleEditorForm } from "@/components/admin/AdminCreativeForms";
import { Badge } from "@/components/ui/Badge";
import { getAdminJournalData } from "@/services/admin-creative.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "New Article",
};

export default async function AdminNewArticlePage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const { categories } = await getAdminJournalData();

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            JOURNAL-001
          </Badge>
          <h1 className="font-display text-4xl tracking-[0.05em] uppercase text-white">
            NEW ARTICLE
          </h1>
        </div>
        <Link
          href="/admin/content/journal"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          ALL ARTICLES
        </Link>
      </div>

      <ArticleEditorForm categories={categories} />
    </div>
  );
}
