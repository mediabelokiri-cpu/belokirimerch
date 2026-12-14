-- ==============================================================================
-- BELOKIRI® Database Migration 0006: Row Level Security (RLS) Policies
-- ==============================================================================

-- Enable RLS on ALL 25 tables
alter table public.profiles enable row level security;
alter table public.user_addresses enable row level security;
alter table public.admin_roles enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.collection_products enable row level security;
alter table public.promotions enable row level security;
alter table public.wishlists enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.order_status_history enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.article_categories enable row level security;
alter table public.articles enable row level security;
alter table public.lookbooks enable row level security;
alter table public.community_submissions enable row level security;
alter table public.site_settings enable row level security;
alter table public.activity_logs enable row level security;

-- 1. profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin_or_above(auth.uid()));

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. user_addresses
create policy "Users manage own addresses"
  on public.user_addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. admin_roles
create policy "Users read own role and super admin manages all"
  on public.admin_roles for select
  using (auth.uid() = user_id or public.is_super_admin(auth.uid()));

create policy "Super admin manages admin roles"
  on public.admin_roles for all
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- 4-9. Catalog (Public read for active items, Admin+ manage)
create policy "Public read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin_or_above(auth.uid()));

create policy "Admin manages categories"
  on public.categories for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Public read active collections"
  on public.collections for select
  using (is_active = true or public.is_editor_or_above(auth.uid()));

create policy "Admin manages collections"
  on public.collections for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Public read active products"
  on public.products for select
  using (status = 'active' or public.is_admin_or_above(auth.uid()));

create policy "Admin manages products"
  on public.products for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Public read active product images"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    ) or public.is_admin_or_above(auth.uid())
  );

create policy "Admin manages product images"
  on public.product_images for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Public read active product variants"
  on public.product_variants for select
  using (
    (is_active = true and exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'active'
    )) or public.is_admin_or_above(auth.uid())
  );

create policy "Admin manages product variants"
  on public.product_variants for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Public read collection products"
  on public.collection_products for select
  using (true);

create policy "Admin manages collection products"
  on public.collection_products for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

-- 10. promotions
create policy "Public read active promotions"
  on public.promotions for select
  using (
    (is_active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
    or public.is_admin_or_above(auth.uid())
  );

create policy "Admin manages promotions"
  on public.promotions for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

-- 11. wishlists
create policy "Users manage own wishlists"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 12-13. carts & cart_items (Authenticated owner; guest carts handled server-side)
create policy "Users manage own carts"
  on public.carts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own cart items"
  on public.cart_items for all
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  );

-- 14-18. Orders, items, payments, shipments, status history
-- No anonymous table-level SELECT to protect customer PII; guest tracking uses server-verified queries.
create policy "Users read own orders and Admin manages all"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin_or_above(auth.uid()));

create policy "Admin updates orders"
  on public.orders for update
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Users read own order items and Admin reads all"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    ) or public.is_admin_or_above(auth.uid())
  );

create policy "Users read own payments and Admin manages all"
  on public.payments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    ) or public.is_admin_or_above(auth.uid())
  );

create policy "Admin manages payments"
  on public.payments for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Users read own shipments and Admin manages all"
  on public.shipments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    ) or public.is_admin_or_above(auth.uid())
  );

create policy "Admin manages shipments"
  on public.shipments for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

create policy "Users read own order history and Admin manages all"
  on public.order_status_history for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    ) or public.is_admin_or_above(auth.uid())
  );

create policy "Admin inserts order status history"
  on public.order_status_history for insert
  with check (public.is_admin_or_above(auth.uid()));

-- 19. inventory_logs
create policy "Admin reads and writes inventory logs"
  on public.inventory_logs for all
  using (public.is_admin_or_above(auth.uid()))
  with check (public.is_admin_or_above(auth.uid()));

-- 20-21. Journal (Public reads only published or due scheduled articles; Editor+ manages)
create policy "Public read article categories"
  on public.article_categories for select
  using (true);

create policy "Editor+ manages article categories"
  on public.article_categories for all
  using (public.is_editor_or_above(auth.uid()))
  with check (public.is_editor_or_above(auth.uid()));

create policy "Public read published articles"
  on public.articles for select
  using (
    status = 'published'
    or (status = 'scheduled' and scheduled_at is not null and scheduled_at <= now())
    or public.is_editor_or_above(auth.uid())
  );

create policy "Editor+ manages articles"
  on public.articles for all
  using (public.is_editor_or_above(auth.uid()))
  with check (public.is_editor_or_above(auth.uid()));

-- 22. Lookbooks
create policy "Public read published lookbooks"
  on public.lookbooks for select
  using (is_published = true or public.is_editor_or_above(auth.uid()));

create policy "Editor+ manages lookbooks"
  on public.lookbooks for all
  using (public.is_editor_or_above(auth.uid()))
  with check (public.is_editor_or_above(auth.uid()));

-- 23. Community Submissions (Public can submit via server/insert and read ONLY published items)
create policy "Public read published community submissions"
  on public.community_submissions for select
  using (status = 'published' or public.is_editor_or_above(auth.uid()));

create policy "Editor+ manages community submissions"
  on public.community_submissions for all
  using (public.is_editor_or_above(auth.uid()))
  with check (public.is_editor_or_above(auth.uid()));

-- 24. site_settings
create policy "Public read public site settings"
  on public.site_settings for select
  using (is_public = true or public.is_admin_or_above(auth.uid()));

create policy "Super admin manages site settings"
  on public.site_settings for all
  using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

-- 25. activity_logs
create policy "Admin+ reads activity logs"
  on public.activity_logs for select
  using (public.is_admin_or_above(auth.uid()));

create policy "Editor+ writes activity logs"
  on public.activity_logs for insert
  with check (public.is_editor_or_above(auth.uid()));
