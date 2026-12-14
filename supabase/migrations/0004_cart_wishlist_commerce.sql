-- ==============================================================================
-- BELOKIRI® Database Migration 0004: Carts, Wishlists, Orders, Payments, Shipments
-- ==============================================================================

-- 11. wishlists (PRD Section 9 & 14)
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_wishlist_user_product unique (user_id, product_id)
);

create index if not exists idx_wishlists_user on public.wishlists (user_id);

drop trigger if exists trg_wishlists_updated_at on public.wishlists;
create trigger trg_wishlists_updated_at
  before update on public.wishlists
  for each row execute function public.set_updated_at();

-- 12. carts (PRD Section 7 & 14)
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete cascade,
  guest_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_cart_owner check (user_id is not null or guest_token is not null)
);

drop trigger if exists trg_carts_updated_at on public.carts;
create trigger trg_carts_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

-- 13. cart_items (PRD Section 7 & 14)
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_cart_variant unique (cart_id, variant_id)
);

create index if not exists idx_cart_items_cart on public.cart_items (cart_id);

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

-- 14. orders (PRD Section 8 & 14)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  access_token_hash text,
  customer_name text not null,
  customer_whatsapp text not null,
  customer_email text,
  province text not null,
  city text not null,
  district text not null,
  full_address text not null,
  postal_code text not null,
  order_notes text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  discount_total numeric(12, 2) not null default 0 check (discount_total >= 0),
  shipping_cost numeric(12, 2) not null default 0 check (shipping_cost >= 0),
  grand_total numeric(12, 2) not null check (grand_total >= 0),
  status public.order_status not null default 'pending_payment',
  source public.order_source not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_created on public.orders (user_id, created_at desc);
create index if not exists idx_orders_status_created on public.orders (status, created_at desc);
create index if not exists idx_orders_number on public.orders (order_number);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 15. order_items (Transaction Snapshots — PRD Section 14)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name_snapshot text not null,
  sku_snapshot text not null,
  size_snapshot text not null,
  color_snapshot text not null,
  unit_price_snapshot numeric(12, 2) not null check (unit_price_snapshot >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_order_items_product on public.order_items (product_id);

drop trigger if exists trg_order_items_updated_at on public.order_items;
create trigger trg_order_items_updated_at
  before update on public.order_items
  for each row execute function public.set_updated_at();

-- 16. payments (PRD Section 8.4 & 14)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'manual',
  payment_method text not null default 'bank_transfer',
  external_reference text,
  amount numeric(12, 2) not null check (amount >= 0),
  status public.payment_status not null default 'pending',
  proof_image_url text,
  paid_at timestamptz,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments (order_id);
create index if not exists idx_payments_ext_ref on public.payments (external_reference);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- 17. shipments (PRD Section 8.5 & 14)
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  courier text not null default '',
  service text not null default '',
  shipping_cost numeric(12, 2) not null default 0 check (shipping_cost >= 0),
  tracking_number text,
  status public.shipping_status not null default 'pending',
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shipments_tracking on public.shipments (tracking_number);

drop trigger if exists trg_shipments_updated_at on public.shipments;
create trigger trg_shipments_updated_at
  before update on public.shipments
  for each row execute function public.set_updated_at();

-- 18. order_status_history (PRD Section 8.6 & 14)
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_order_status_history_order on public.order_status_history (order_id, created_at desc);

drop trigger if exists trg_order_status_history_updated_at on public.order_status_history;
create trigger trg_order_status_history_updated_at
  before update on public.order_status_history
  for each row execute function public.set_updated_at();

-- 19. inventory_logs (PRD Section 8.7 & 14)
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  delta integer not null,
  previous_stock integer not null,
  new_stock integer not null check (new_stock >= 0),
  reason text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inventory_logs_variant on public.inventory_logs (variant_id, created_at desc);

drop trigger if exists trg_inventory_logs_updated_at on public.inventory_logs;
create trigger trg_inventory_logs_updated_at
  before update on public.inventory_logs
  for each row execute function public.set_updated_at();
