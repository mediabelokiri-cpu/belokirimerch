# BELOKIRI® Official Website — Testing & Verification Matrix

This document covers the PRD Section 19 acceptance checklist and automated/live verification results.

## 1. Build, Type & Lint Gates
- `npx next typegen`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build` (Next.js 16.5.1 Turbopack + Cache Components + Proxy)

## 2. Acceptance Checklist (PRD Section 19)

| Area | Verification Case | Expected Result |
|---|---|---|
| Public Website | `/`, `/shop`, `/collections`, `/journal`, `/lookbook`, `/community`, `/about`, `/policies/*` | HTTP `200`, responsive desktop/mobile layout, zero horizontal overflow |
| SEO | `/sitemap.xml`, `/robots.txt`, dynamic product/article metadata | Valid XML sitemap & robots rules disallowing `/admin/`, `/account/`, `/checkout`, `/order/`, `/api/` |
| Product & Variants | Variant selector (`size × color`), SKU update, out-of-stock guard | Out-of-stock combinations blocked from Cart & WhatsApp Order |
| Shopping Cart | Guest `HttpOnly` cookie cart + authenticated user cart merge | Server recalculates unit price & stock before checkout |
| Checkout & Atomic Stock | `create_order_with_stock_lock` under valid & oversell inputs | Deducts stock atomically; rejects `quantity > stock_quantity`; never negative stock |
| Stock Restoration | `restore_order_stock` on order cancellation / failed webhook | Restores variant stock once (idempotent) and logs in `inventory_logs` |
| Payment & Webhook | Unsigned POST to `/api/webhooks/payment` | Returns `401` (rejects unverified callbacks) |
| Guest Tracking | `/tracking` lookup + `/order/[order_number]` | Requires matching Order Number + WhatsApp/Email or signed access token |
| Admin RBAC | Unauthenticated access to `/admin*` | Redirects `307` to `/account/login?next=...` |
| Creative Moderation | Draft/future articles & pending community works | Hidden from public queries and `anon` REST API via RLS |
| Client Secret Scan | Audit all `"use client"` files | Zero imports of `lib/supabase/admin` or `SUPABASE_SERVICE_ROLE_KEY` |

## 3. Live Database & Transaction Verification
Run against the target Supabase project after applying `supabase/migrations/0001` through `0008`:
1. Confirm all 25 tables, 6+ RPCs, and storage buckets exist.
2. Confirm `anon` key cannot read `orders`, `profiles`, `admin_roles`, `activity_logs`, draft `articles`, or `pending` `community_submissions`.
3. Confirm `create_order_with_stock_lock` succeeds for `qty <= stock`, fails for `qty > stock`, and `restore_order_stock` restores stock without duplicating restoration logs.
