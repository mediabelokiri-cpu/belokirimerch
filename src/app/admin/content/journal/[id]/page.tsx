import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleEditorForm } from "@/components/admin/AdminCreativeForms";
import { Badge } from "@/components/ui/Badge";
import { getAdminArticleById } from "@/services/admin-creative.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Edit Article",
};

export default async function AdminEditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const { id } = await params;
  const data = await getAdminArticleById(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            EDIT ARTICLE
          </Badge>
          <h1 className="font-display text-4xl tracking-[0.05em] uppercase text-white">
            {data.article.title}
          </h1>
        </div>
        <Link
          href="/admin/content/journal"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          ALL ARTICLES
        </Link>
      </div>

      <ArticleEditorForm article={data.article} categories={data.categories} />
    </div>
  );
}
