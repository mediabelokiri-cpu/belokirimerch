import Link from "next/link";
import type { Category } from "@/types/database";

interface ShopFiltersProps {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  sort?: string;
  categories: Category[];
  sizes: string[];
  colors: string[];
}

export function ShopFilters({
  q = "",
  category = "",
  size = "",
  color = "",
  sort = "latest",
  categories,
  sizes,
  colors,
}: ShopFiltersProps) {
  const hasFilters = Boolean(q || category || size || color || (sort && sort !== "latest"));

  return (
    <search className="border border-[#2A2A2A] bg-[#121212] p-4 sm:p-5">
      <form
        action="/shop"
        method="GET"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end"
      >
        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="shop-search-q"
            className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Search
          </label>
          <input
            id="shop-search-q"
            name="q"
            type="search"
            defaultValue={q}
            enterKeyHint="search"
            placeholder="Search products..."
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-2.5 text-base text-white placeholder:text-[#737373] focus:border-white"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="shop-filter-category"
            className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Category
          </label>
          <select
            id="shop-filter-category"
            name="category"
            defaultValue={category}
            className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-base text-white focus:border-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="shop-filter-size"
            className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Size
          </label>
          <select
            id="shop-filter-size"
            name="size"
            defaultValue={size}
            className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-base text-white focus:border-white"
          >
            <option value="">All Sizes</option>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="shop-filter-color"
            className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Color
          </label>
          <select
            id="shop-filter-color"
            name="color"
            defaultValue={color}
            className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-base text-white focus:border-white"
          >
            <option value="">All Colors</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="shop-filter-sort"
            className="font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Sort
          </label>
          <select
            id="shop-filter-sort"
            name="sort"
            defaultValue={sort}
            className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-base text-white focus:border-white"
          >
            <option value="latest">Latest</option>
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1F1F1F]">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F] cursor-pointer"
            >
              APPLY FILTERS
            </button>
            {hasFilters ? (
              <Link
                href="/shop"
                className="inline-flex min-h-[44px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] hover:border-white hover:text-white"
              >
                RESET
              </Link>
            ) : null}
          </div>
        </div>
      </form>
    </search>
  );
}
