import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ProductEditorForm,
  ProductImagesManager,
  ProductVariantsManager,
} from "@/components/admin/AdminProductForms";
import { Badge } from "@/components/ui/Badge";
import { getAdminProductDetail } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Edit Product",
};

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const { id } = await params;
  const data = await getAdminProductDetail(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="max-w-5xl flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            EDIT PRODUCT
          </Badge>
          <h1 className="font-display text-4xl tracking-[0.05em] uppercase text-white">
            {data.product.name}
          </h1>
        </div>
        <Link
          href="/admin/products"
          className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-white"
        >
          ALL PRODUCTS
        </Link>
      </div>

      <ProductEditorForm
        product={data.product}
        categories={data.categories}
        collections={data.collections}
        assignedCollectionIds={data.assignedCollectionIds}
      />

      <ProductImagesManager
        productId={data.product.id}
        images={data.product.product_images}
      />

      <ProductVariantsManager
        productId={data.product.id}
        variants={data.product.product_variants}
      />

      {data.inventoryLogs.length > 0 ? (
        <section className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
            INVENTORY AUDIT LOG
          </h2>
          <ul className="divide-y divide-[#1F1F1F] text-xs">
            {data.inventoryLogs.map((log) => (
              <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span className="text-white">
                  <strong>{log.product_variants?.sku}</strong>: {log.previous_stock} →{" "}
                  {log.new_stock} ({log.delta >= 0 ? `+${log.delta}` : log.delta}) —{" "}
                  <span className="text-[#A3A3A3]">{log.reason}</span>
                </span>
                <time className="text-[#A3A3A3]">
                  {new Date(log.created_at).toLocaleString("en-US")}
                </time>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
