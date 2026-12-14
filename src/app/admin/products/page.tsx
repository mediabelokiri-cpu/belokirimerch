import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminProductsList } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Products",
};

export default async function AdminProductsPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const products = await getAdminProductsList();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-5">
        <div>
          <Badge variant="red" className="mb-2">
            PRODUCT MANAGEMENT
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
            PRODUCTS ({products.length})
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center bg-[#C92828] px-5 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
        >
          + CREATE PRODUCT
        </Link>
      </div>

      {products.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Products catalog table"
          className="overflow-x-auto border border-[#2A2A2A] bg-[#121212] p-4"
        >
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Total Stock</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {products.map((p) => {
                const stock = (p.product_variants ?? []).reduce(
                  (sum, v) => sum + v.stock_quantity,
                  0
                );
                return (
                  <tr key={p.id} className="hover:bg-[#1A1A1A]">
                    <td className="py-3 pr-4">
                      <p className="font-heading font-bold uppercase text-white">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">/{p.slug}</p>
                    </td>
                    <td className="py-3 pr-4 text-[#D4D4D4]">
                      {p.categories?.name ?? "-"}
                    </td>
                    <td className="py-3 pr-4 text-white">
                      {formatCurrencyIDR(Number(p.discount_price ?? p.base_price))}
                    </td>
                    <td className="py-3 pr-4 text-white">
                      {stock} ({p.product_variants?.length ?? 0} SKU)
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={p.status === "active" ? "white" : "muted"}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828] hover:underline"
                      >
                        MANAGE
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No products created yet.</p>
        </div>
      )}
    </div>
  );
}
