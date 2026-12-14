-- ==============================================================================
-- BELOKIRI® Database Migration 0003: Catalog, Variants, Collections, Promotions
-- ==============================================================================

-- 4. categories (PRD Section 14)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_active_sort on public.categories (is_active, sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 5. collections (PRD Section 14)
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_collections_active_featured on public.collections (is_active, is_featured, sort_order);

drop trigger if exists trg_collections_updated_at on public.collections;
create trigger trg_collections_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

-- 6. products (PRD Section 14)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  base_price numeric(12, 2) not null check (base_price >= 0),
  discount_price numeric(12, 2) check (discount_price is null or discount_price >= 0),
  status public.product_status not null default 'draft',
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_product_discount_lt_base check (discount_price is null or discount_price <= base_price)
);

create index if not exists idx_products_status_created on public.products (status, created_at desc);
create index if not exists idx_products_category_status on public.products (category_id, status);
create index if not exists idx_products_featured on public.products (is_featured) where status = 'active';

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 7. product_images (PRD Section 14)
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images (product_id, sort_order);

drop trigger if exists trg_product_images_updated_at on public.product_images;
create trigger trg_product_images_updated_at
  before update on public.product_images
  for each row execute function public.set_updated_at();

-- 8. product_variants (PRD Section 6.3, 8.7 & 14)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  size text not null,
  color text not null,
  color_hex text,
  price_override numeric(12, 2) check (price_override is null or price_override >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_product_variant_size_color unique (product_id, size, color)
);

create index if not exists idx_product_variants_product on public.product_variants (product_id, is_active);
create index if not exists idx_product_variants_size_color on public.product_variants (size, color);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- 9. collection_products (PRD Section 14)
create table if not exists public.collection_products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_collection_product unique (collection_id, product_id)
);

create index if not exists idx_collection_products_collection on public.collection_products (collection_id, sort_order);

drop trigger if exists trg_collection_products_updated_at on public.collection_products;
create trigger trg_collection_products_updated_at
  before update on public.collection_products
  for each row execute function public.set_updated_at();

-- 10. promotions (PRD Section 14)
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12, 2) not null check (discount_value >= 0),
  min_purchase numeric(12, 2) not null default 0 check (min_purchase >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_promotions_active_code on public.promotions (is_active, code);

drop trigger if exists trg_promotions_updated_at on public.promotions;
create trigger trg_promotions_updated_at
  before update on public.promotions
  for each row execute function public.set_updated_at();
