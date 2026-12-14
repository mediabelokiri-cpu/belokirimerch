# BELOKIRI® Official Website — Architecture Overview

## 1. System Architecture
- **Frontend & SSR:** Next.js 16 (App Router, Turbopack, Cache Components, Partial Prerendering) + TypeScript + Tailwind CSS v4.
- **Backend & Database:** Supabase PostgreSQL (25 tables), Supabase Auth (PKCE + SSR cookie sessions), Supabase Storage (6 buckets: 4 public media buckets + 2 private buckets for `community-submissions` and `payment-proofs`), Row Level Security (RLS), and transactional PostgreSQL RPCs.
- **Security Boundaries:**
  - `src/proxy.ts` refreshes Supabase session cookies and gates `/account/*` and `/admin/*`.
  - `src/lib/supabase/admin.ts` (`import "server-only"`) isolates `SUPABASE_SERVICE_ROLE_KEY` exclusively to trusted server actions/services.
  - All monetary calculations (`unit_price`, `discount_total`, `shipping_cost`, `grand_total`) and variant stock reservations run server-side inside `public.create_order_with_stock_lock(...)` with `FOR UPDATE` row locking.

## 2. Route Groups & Modules
- `(store)`: `/`, `/shop`, `/product/[slug]`, `/collections`, `/collections/[slug]`, `/cart`, `/checkout`, `/order/[order_number]`, `/tracking`, `/about`, `/policies/[slug]`, `/account/profile`, `/account/orders`, `/account/wishlist`.
- `(journal)`: `/journal`, `/journal/[slug]`.
- `(community)`: `/lookbook`, `/lookbook/[slug]`, `/community`.
- `account`: `/account/login`, `/account/register`, `/account/reset-password`.
- `admin`: `/admin` (Overview), `/admin/products`, `/admin/taxonomy`, `/admin/orders`, `/admin/customers`, `/admin/content/*` (Journal, Lookbooks, Community), `/admin/settings`, `/admin/users`, `/admin/logs`.
- `api`: `/api/auth/callback`, `/api/health`, `/api/webhooks/payment`.

## 3. Role-Based Access Control (RBAC)
- `SUPER_ADMIN`: Full access across all modules, `site_settings`, `admin_roles`, and `activity_logs`.
- `ADMIN`: Products, variants, inventory, categories, collections, promotions, orders, payments, shipments, and customers.
- `EDITOR`: Journal articles, Lookbooks, and Community submission moderation.
