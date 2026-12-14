"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Trash2, Upload } from "lucide-react";
import {
  adjustVariantStockAction,
  createAdminProductAction,
  createVariantAction,
  deleteProductImageAction,
  updateAdminProductAction,
  uploadProductImageAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type {
  Category,
  Collection,
  Product,
  ProductImage,
  ProductVariant,
} from "@/types/database";

const initialState: AdminActionState = {};

function FeedbackBox({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B]" aria-hidden="true" />
        <span>{state.error}</span>
      </div>
    );
  }
  if (state.success) {
    return (
      <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
        <span>{state.success}</span>
      </div>
    );
  }
  return null;
}

export function ProductEditorForm({
  product,
  categories,
  collections,
  assignedCollectionIds = [],
}: {
  product?: Product;
  categories: Category[];
  collections?: Collection[];
  assignedCollectionIds?: string[];
}) {
  const actionFn = product ? updateAdminProductAction : createAdminProductAction;
  const [state, formAction, isPending] = useActionState(actionFn, initialState);

  return (
    <form action={formAction} className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-5">
      {product ? <input type="hidden" name="productId" value={product.id} /> : null}

      <FeedbackBox state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="prod-name"
          name="name"
          label="Product Name"
          defaultValue={product?.name ?? ""}
          required
        />
        <Input
          id="prod-slug"
          name="slug"
          label="URL Slug"
          defaultValue={product?.slug ?? ""}
          placeholder="belokiri-resist-tee"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="prod-category"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Category
          </label>
          <select
            id="prod-category"
            name="categoryId"
            defaultValue={product?.category_id ?? ""}
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="prod-base-price"
          name="basePrice"
          label="Base Price (IDR)"
          type="number"
          min={0}
          defaultValue={product?.base_price ?? 0}
          required
        />

        <Input
          id="prod-discount-price"
          name="discountPrice"
          label="Discount Price (Optional)"
          type="number"
          min={0}
          defaultValue={product?.discount_price ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="prod-description"
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Description
        </label>
        <textarea
          id="prod-description"
          name="description"
          rows={4}
          defaultValue={product?.description ?? ""}
          className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3 items-end">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="prod-status"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Status
          </label>
          <select
            id="prod-status"
            name="status"
            defaultValue={product?.status ?? "draft"}
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
          >
            <option value="draft">Draft (Hidden)</option>
            <option value="active">Active (Public)</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <label className="flex min-h-[48px] items-center gap-2.5 border border-[#2A2A2A] bg-[#080808] px-4 text-sm text-white cursor-pointer">
          <input
            type="checkbox"
            name="isNewArrival"
            defaultChecked={product?.is_new_arrival ?? false}
            className="h-4 w-4 accent-[#C92828]"
          />
          <span>New Arrival</span>
        </label>

        <label className="flex min-h-[48px] items-center gap-2.5 border border-[#2A2A2A] bg-[#080808] px-4 text-sm text-white cursor-pointer">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={product?.is_featured ?? false}
            className="h-4 w-4 accent-[#C92828]"
          />
          <span>Featured</span>
        </label>
      </div>

      {product && collections && collections.length > 0 ? (
        <fieldset className="border border-[#2A2A2A] bg-[#080808] p-4">
          <legend className="px-2 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
            Assign Collections
          </legend>
          <div className="flex flex-wrap gap-4 pt-1">
            {collections.map((col) => (
              <label key={col.id} className="flex items-center gap-2 text-sm text-white cursor-pointer">
                <input
                  type="checkbox"
                  name="collectionIds"
                  value={col.id}
                  defaultChecked={assignedCollectionIds.includes(col.id)}
                  className="h-4 w-4 accent-[#C92828]"
                />
                <span>{col.title}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="prod-meta-title"
          name="metaTitle"
          label="SEO Meta Title (Optional)"
          defaultValue={product?.meta_title ?? ""}
        />
        <Input
          id="prod-meta-desc"
          name="metaDescription"
          label="SEO Meta Description (Optional)"
          defaultValue={product?.meta_description ?? ""}
        />
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isPending}>
        {isPending
          ? "Saving..."
          : product
          ? "Update Product"
          : "Create Product & Add Variants"}
      </Button>
    </form>
  );
}

export function ProductImagesManager({
  productId,
  images,
}: {
  productId: string;
  images: ProductImage[];
}) {
  const [state, formAction, isPending] = useActionState(
    uploadProductImageAction,
    initialState
  );

  return (
    <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-5">
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3">
        PRODUCT IMAGES
      </h2>

      {images.length > 0 ? (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="border border-[#2A2A2A] bg-[#080808] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.image_url}
                alt={img.alt_text}
                className="aspect-[3/4] w-full object-cover bg-white"
              />
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-[#A3A3A3]">
                  {img.is_primary ? "PRIMARY" : "GALLERY"}
                </span>
                <form action={deleteProductImageAction}>
                  <input type="hidden" name="imageId" value={img.id} />
                  <input type="hidden" name="productId" value={productId} />
                  <button
                    type="submit"
                    aria-label="Delete product image"
                    className="text-[#A3A3A3] hover:text-[#C92828] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#A3A3A3]">No images uploaded yet.</p>
      )}

      <form action={formAction} className="flex flex-col gap-4 border-t border-[#2A2A2A] pt-4">
        <input type="hidden" name="productId" value={productId} />
        <FeedbackBox state={state} />

        <div className="grid gap-4 sm:grid-cols-2 items-end">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prod-image-file"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Upload Image (JPG/PNG/WEBP, max 5MB)
            </label>
            <input
              id="prod-image-file"
              name="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4]"
            />
          </div>

          <Input
            id="prod-image-alt"
            name="altText"
            label="Alt Text"
            placeholder="Front view of garment"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
          <input
            type="checkbox"
            name="isPrimary"
            defaultChecked={images.length === 0}
            className="h-4 w-4 accent-[#C92828]"
          />
          <span>Set as primary product image</span>
        </label>

        <Button type="submit" variant="secondary" disabled={isPending}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{isPending ? "Uploading..." : "Upload Image"}</span>
        </Button>
      </form>
    </section>
  );
}

export function ProductVariantsManager({
  productId,
  variants,
}: {
  productId: string;
  variants: ProductVariant[];
}) {
  const [addState, addAction, isAdding] = useActionState(
    createVariantAction,
    initialState
  );
  const [stockState, stockAction, isAdjusting] = useActionState(
    adjustVariantStockAction,
    initialState
  );

  return (
    <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-6">
      <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3">
        VARIANTS &amp; INVENTORY
      </h2>

      <FeedbackBox state={stockState} />

      {variants.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Product variants table"
          className="overflow-x-auto"
        >
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Color / Size</th>
                <th className="py-2.5 pr-4">Current Stock</th>
                <th className="py-2.5">Manual Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {variants.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 pr-4 font-heading font-bold text-white">
                    {v.sku}
                  </td>
                  <td className="py-3 pr-4 text-[#D4D4D4]">
                    {v.color} / {v.size}
                  </td>
                  <td className="py-3 pr-4 font-bold text-white">
                    {v.stock_quantity}
                  </td>
                  <td className="py-3">
                    <form action={stockAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="productId" value={productId} />
                      <input type="hidden" name="variantId" value={v.id} />
                      <input
                        type="number"
                        name="newStock"
                        min={0}
                        defaultValue={v.stock_quantity}
                        aria-label={`New stock for ${v.sku}`}
                        className="w-24 border border-[#2A2A2A] bg-[#080808] px-2.5 py-1.5 text-sm text-white"
                      />
                      <input
                        type="text"
                        name="reason"
                        defaultValue="manual_restock"
                        aria-label={`Reason for ${v.sku}`}
                        className="w-40 border border-[#2A2A2A] bg-[#080808] px-2.5 py-1.5 text-sm text-white"
                      />
                      <Button type="submit" variant="outline" size="sm" disabled={isAdjusting}>
                        Save
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-[#A3A3A3]">
          No variants added yet. Add at least one SKU variant below so customers can purchase this product.
        </p>
      )}

      <form action={addAction} className="flex flex-col gap-4 border-t border-[#2A2A2A] pt-5">
        <input type="hidden" name="productId" value={productId} />
        <h3 className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#C92828]">
          ADD NEW VARIANT
        </h3>
        <FeedbackBox state={addState} />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input id="var-sku" name="sku" label="SKU" placeholder="BLK-RST-BLK-L" required />
          <Input id="var-color" name="color" label="Color" placeholder="Black" required />
          <Input id="var-size" name="size" label="Size" placeholder="L" required />
          <Input
            id="var-stock"
            name="stockQuantity"
            label="Initial Stock"
            type="number"
            min={0}
            defaultValue={0}
            required
          />
          <Input
            id="var-price"
            name="priceOverride"
            label="Price Override"
            type="number"
            min={0}
            placeholder="Optional"
          />
        </div>

        <Button type="submit" variant="primary" size="md" disabled={isAdding}>
          {isAdding ? "Adding Variant..." : "Add Variant"}
        </Button>
      </form>
    </section>
  );
}
