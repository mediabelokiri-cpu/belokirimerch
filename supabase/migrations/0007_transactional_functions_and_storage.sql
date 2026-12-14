-- ==============================================================================
-- BELOKIRI® Database Migration 0007: Transactional Order/Stock RPC & Storage
-- ==============================================================================

-- Atomic Order Creation with Row-Level Stock Locking (PRD Section 8.7)
-- Server-side price calculation and atomic stock deduction inside one transaction.
create or replace function public.create_order_with_stock_lock(
  p_order_number text,
  p_user_id uuid,
  p_access_token_hash text,
  p_customer_name text,
  p_customer_whatsapp text,
  p_customer_email text,
  p_province text,
  p_city text,
  p_district text,
  p_full_address text,
  p_postal_code text,
  p_order_notes text,
  p_shipping_cost numeric,
  p_discount_total numeric,
  p_courier text,
  p_service text,
  p_payment_provider text,
  p_payment_method text,
  p_source public.order_source,
  p_items jsonb -- array of { "variant_id": uuid, "quantity": int }
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_subtotal numeric(12, 2) := 0;
  v_grand_total numeric(12, 2);
  v_item jsonb;
  v_variant record;
  v_qty integer;
  v_unit_price numeric(12, 2);
  v_line_total numeric(12, 2);
  v_new_stock integer;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  -- Create order shell first so order_items & inventory_logs can reference it
  insert into public.orders (
    order_number, user_id, access_token_hash,
    customer_name, customer_whatsapp, customer_email,
    province, city, district, full_address, postal_code, order_notes,
    subtotal, discount_total, shipping_cost, grand_total,
    status, source
  )
  values (
    p_order_number, p_user_id, p_access_token_hash,
    p_customer_name, p_customer_whatsapp, p_customer_email,
    p_province, p_city, p_district, p_full_address, p_postal_code, p_order_notes,
    0, greatest(coalesce(p_discount_total, 0), 0), greatest(coalesce(p_shipping_cost, 0), 0), 0,
    'pending_payment', coalesce(p_source, 'website')
  )
  returning id into v_order_id;

  -- Lock and validate each variant in deterministic order to avoid deadlocks
  for v_item in
    select value from jsonb_array_elements(p_items)
    order by (value ->> 'variant_id')::uuid
  loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid item quantity';
    end if;

    select
      pv.id as variant_id,
      pv.product_id,
      pv.sku,
      pv.size,
      pv.color,
      pv.price_override,
      pv.stock_quantity,
      pv.is_active as variant_active,
      p.name as product_name,
      p.base_price,
      p.discount_price,
      p.status as product_status
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item ->> 'variant_id')::uuid
    for update of pv;

    if not found then
      raise exception 'Variant not found';
    end if;

    if v_variant.product_status <> 'active' or v_variant.variant_active <> true then
      raise exception 'Product % (%) is unavailable', v_variant.product_name, v_variant.sku;
    end if;

    if v_variant.stock_quantity < v_qty then
      raise exception 'Insufficient stock for SKU % (available: %, requested: %)',
        v_variant.sku, v_variant.stock_quantity, v_qty;
    end if;

    -- Server-side authoritative pricing
    v_unit_price := coalesce(
      v_variant.price_override,
      v_variant.discount_price,
      v_variant.base_price
    );
    v_line_total := v_unit_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;
    v_new_stock := v_variant.stock_quantity - v_qty;

    update public.product_variants
      set stock_quantity = v_new_stock
      where id = v_variant.variant_id;

    insert into public.order_items (
      order_id, product_id, variant_id,
      product_name_snapshot, sku_snapshot, size_snapshot, color_snapshot,
      unit_price_snapshot, quantity, line_total
    ) values (
      v_order_id, v_variant.product_id, v_variant.variant_id,
      v_variant.product_name, v_variant.sku, v_variant.size, v_variant.color,
      v_unit_price, v_qty, v_line_total
    );

    insert into public.inventory_logs (
      variant_id, order_id, delta, previous_stock, new_stock, reason, actor_id
    ) values (
      v_variant.variant_id, v_order_id, -v_qty, v_variant.stock_quantity, v_new_stock,
      'order_created', p_user_id
    );
  end loop;

  v_grand_total := greatest(v_subtotal - greatest(coalesce(p_discount_total, 0), 0), 0)
                 + greatest(coalesce(p_shipping_cost, 0), 0);

  update public.orders
    set subtotal = v_subtotal,
        grand_total = v_grand_total
    where id = v_order_id;

  insert into public.payments (order_id, provider, payment_method, amount, status)
  values (v_order_id, coalesce(p_payment_provider, 'manual'), coalesce(p_payment_method, 'bank_transfer'), v_grand_total, 'pending');

  insert into public.shipments (order_id, courier, service, shipping_cost, status)
  values (v_order_id, coalesce(p_courier, ''), coalesce(p_service, ''), greatest(coalesce(p_shipping_cost, 0), 0), 'pending');

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (v_order_id, null, 'pending_payment', p_user_id, 'Order created');

  return v_order_id;
end;
$$;

-- Atomic Stock Restoration on Order Cancellation / Expiration (PRD Section 8.7)
create or replace function public.restore_order_stock(
  p_order_id uuid,
  p_actor_id uuid,
  p_reason text default 'order_cancelled'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
  v_current_stock integer;
  v_new_stock integer;
begin
  -- Prevent double restoration by checking inventory_logs for existing restore entry
  if exists (
    select 1 from public.inventory_logs
    where order_id = p_order_id and delta > 0
  ) then
    return;
  end if;

  for v_item in
    select variant_id, quantity
    from public.order_items
    where order_id = p_order_id and variant_id is not null
    order by variant_id
  loop
    select stock_quantity into v_current_stock
    from public.product_variants
    where id = v_item.variant_id
    for update;

    if found then
      v_new_stock := v_current_stock + v_item.quantity;
      update public.product_variants
        set stock_quantity = v_new_stock
        where id = v_item.variant_id;

      insert into public.inventory_logs (
        variant_id, order_id, delta, previous_stock, new_stock, reason, actor_id
      ) values (
        v_item.variant_id, p_order_id, v_item.quantity, v_current_stock, v_new_stock,
        p_reason, p_actor_id
      );
    end if;
  end loop;
end;
$$;

-- Storage Buckets Setup (PRD Section 14)
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('journal-images', 'journal-images', true),
  ('lookbook-images', 'lookbook-images', true),
  ('brand-assets', 'brand-assets', true),
  ('community-submissions', 'community-submissions', false)
on conflict (id) do nothing;

-- Storage RLS Policies
create policy "Public read approved media buckets"
  on storage.objects for select
  using (bucket_id in ('product-images', 'journal-images', 'lookbook-images', 'brand-assets'));

create policy "Admin manages product and brand buckets"
  on storage.objects for all
  using (
    bucket_id in ('product-images', 'brand-assets')
    and public.is_admin_or_above(auth.uid())
  )
  with check (
    bucket_id in ('product-images', 'brand-assets')
    and public.is_admin_or_above(auth.uid())
  );

create policy "Editor+ manages journal and lookbook buckets"
  on storage.objects for all
  using (
    bucket_id in ('journal-images', 'lookbook-images')
    and public.is_editor_or_above(auth.uid())
  )
  with check (
    bucket_id in ('journal-images', 'lookbook-images')
    and public.is_editor_or_above(auth.uid())
  );

create policy "Editor+ reads community submissions bucket"
  on storage.objects for select
  using (
    bucket_id = 'community-submissions'
    and public.is_editor_or_above(auth.uid())
  );
