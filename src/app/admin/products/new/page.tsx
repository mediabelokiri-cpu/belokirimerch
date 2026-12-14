import type { Metadata } from "next";
import Link from "next/link";
import { ProductEditorForm } from "@/components/admin/AdminProductForms";
import { Badge } from "@/components/ui/Badge";
import { getAdminTaxonomyData } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "New Product",
};

export default async function AdminNewProductPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const { categories } = await getAdminTaxonomyData();

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            PRODUCT CREATION
          </Badge>
          <h1 className="font-display text-4xl tracking-[0.05em] uppercase text-white">
            NEW PRODUCT
          </h1>
        </div>
        <Link
          href="/admin/products"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          BACK TO PRODUCTS
        </Link>
      </div>

      <ProductEditorForm categories={categories} />
    </div>
  );
}
