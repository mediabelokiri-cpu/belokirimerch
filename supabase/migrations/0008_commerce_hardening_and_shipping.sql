-- ==============================================================================
-- BELOKIRI® Database Migration 0008: Commerce RPC Hardening, Shipping & Proofs
-- ==============================================================================

-- 1. Restrict transactional stock/order RPCs strictly to server-side service_role
revoke all on function public.create_order_with_stock_lock(
  text, uuid, text, text, text, text, text, text, text, text, text, text,
  numeric, numeric, text, text, text, text, public.order_source, jsonb
) from public, anon, authenticated;

grant execute on function public.create_order_with_stock_lock(
  text, uuid, text, text, text, text, text, text, text, text, text, text,
  numeric, numeric, text, text, text, text, public.order_source, jsonb
) to service_role;

revoke all on function public.restore_order_stock(uuid, uuid, text)
from public, anon, authenticated;

grant execute on function public.restore_order_stock(uuid, uuid, text)
to service_role;

-- 2. Private storage bucket for customer manual payment proofs
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

drop policy if exists "Admin+ reads payment proofs bucket" on storage.objects;
create policy "Admin+ reads payment proofs bucket"
  on storage.objects for select
  using (
    bucket_id = 'payment-proofs'
    and public.is_admin_or_above(auth.uid())
  );

-- 3. Default V1 Shipping & Manual Payment settings in site_settings
insert into public.site_settings (key, value, is_public)
values
  (
    'shipping_config',
    '{
      "default_flat_rate": 25000,
      "free_shipping_threshold": 0,
      "couriers": [
        { "courier": "JNE", "service": "REG", "label": "JNE Regular (2-4 Days)", "multiplier": 1 },
        { "courier": "J&T", "service": "EZ", "label": "J&T Express (2-3 Days)", "multiplier": 1 }
      ],
      "province_rates": {
        "DKI Jakarta": 15000,
        "Jawa Barat": 18000,
        "Banten": 18000,
        "Jawa Tengah": 22000,
        "DI Yogyakarta": 22000,
        "Jawa Timur": 24000,
        "Bali": 28000
      }
    }'::jsonb,
    true
  ),
  (
    'payment_config',
    '{
      "active_provider": "manual",
      "bank_accounts": [
        {
          "bank_name": "BCA (Configure in Admin Settings)",
          "account_number": "Configure in Admin Settings",
          "account_holder": "BELOKIRI"
        }
      ],
      "qris_image_url": "",
      "instructions": "Transfer the exact grand total and upload your payment receipt on the order page."
    }'::jsonb,
    true
  )
on conflict (key) do nothing;
