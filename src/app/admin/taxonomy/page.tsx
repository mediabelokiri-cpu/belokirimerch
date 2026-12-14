import type { Metadata } from "next";
import {
  CreateCategoryForm,
  CreateCollectionForm,
  CreatePromotionForm,
} from "@/components/admin/AdminTaxonomyForms";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminTaxonomyData } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Taxonomy & Promos",
};

export default async function AdminTaxonomyPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const { categories, collections, promotions } = await getAdminTaxonomyData();

  return (
    <div className="max-w-5xl flex flex-col gap-8">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          CATALOG STRUCTURE
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          CATEGORIES, COLLECTIONS &amp; PROMOS
        </h1>
      </div>

      {/* Categories */}
      <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-4">
        <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
          CATEGORIES ({categories.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Badge key={c.id} variant="outline">
              {c.name} (/{c.slug})
            </Badge>
          ))}
        </div>
        <CreateCategoryForm />
      </section>

      {/* Collections */}
      <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-4">
        <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
          COLLECTIONS ({collections.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {collections.map((c) => (
            <Badge key={c.id} variant={c.is_featured ? "red" : "outline"}>
              {c.title} (/{c.slug})
            </Badge>
          ))}
        </div>
        <CreateCollectionForm />
      </section>

      {/* Promotions */}
      <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-4">
        <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
          PROMOTIONS &amp; VOUCHERS ({promotions.length})
        </h2>
        {promotions.length > 0 ? (
          <ul className="divide-y divide-[#1F1F1F] text-sm">
            {promotions.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong className="text-[#C92828]">{p.code}</strong> — {p.name}
                </span>
                <span className="text-[#D4D4D4]">
                  {p.discount_type === "percentage"
                    ? `${p.discount_value}%`
                    : formatCurrencyIDR(Number(p.discount_value))}
                  {Number(p.min_purchase) > 0
                    ? ` (Min ${formatCurrencyIDR(Number(p.min_purchase))})`
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <CreatePromotionForm />
      </section>
    </div>
  );
}
