# BELOKIRI® Official Website

> **Melawan Seperlunya, Jualan Selamanya.**  
> Independent Dark Streetwear E-Commerce, Journal & Creative Community Platform.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Server Components, Turbopack, Cache Components)
- **Styling:** Tailwind CSS v4 + BELOKIRI® Dark Streetwear Design System (`#080808` Black / `#FFFFFF` White / `#C92828` Red)
- **Icons:** `lucide-react`
- **Validation:** `zod`
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Hosting:** Vercel + GitHub

---

## Implemented Modules (Phases 1–6)

- **Foundation (`Phase 1`):** Next.js 16 + Supabase SSR/Admin + `src/proxy.ts` + 25-table PostgreSQL migrations (`0001`–`0008`) + RBAC + Auth (`/account/login`, `/account/register`, `/account/reset-password`).
- **Public Storefront (`Phase 2`):** Sticky header, mobile `<dialog>` drawer, search modal, 10-section Homepage, `/about`, `/policies/[slug]`, and footer.
- **Commerce (`Phase 3`):** `/shop` filters/sort/pagination, `/collections`, `/product/[slug]` variant matrix + WhatsApp Order, persistent `/cart`, guest `/checkout` + promo codes + zone shipping, `/order/[order_number]` + manual proof upload, `/api/webhooks/payment` (Midtrans/Xendit ready), `/tracking`, and customer account (`/account/profile`, `/account/orders`, `/account/wishlist`).
- **Admin Dashboard (`Phase 4`):** `/admin` overview KPIs, `/admin/products` CRUD + image upload + variant stock logs, `/admin/taxonomy`, `/admin/orders` + manual payment verification + shipping/resi, `/admin/customers`, `/admin/settings`, `/admin/users` (`SUPER_ADMIN`), `/admin/logs`.
- **Creative Platform (`Phase 5`):** `/journal` & `/journal/[slug]`, `/lookbook` & `/lookbook/[slug]`, `/community` spotlight + moderated submission form, and `/admin/content/*` CMS & moderation.
- **SEO & Production (`Phase 6`):** Dynamic `/sitemap.xml`, `/robots.txt`, Open Graph defaults, rate limiting, security audit, and documentation.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and configure your Supabase project credentials, `NEXT_PUBLIC_SITE_URL`, and `WHATSAPP_NUMBER`.

3. **Apply Supabase database migrations & seed:**
   Execute `supabase/migrations/0001` through `0008` in order, followed by `supabase/seed.sql` via the Supabase SQL Editor.

4. **Run development server:**
   ```bash
   npm run dev
   ```

---

## Verification & Docs

- Architecture: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Testing Matrix: [`docs/TESTING.md`](./docs/TESTING.md)
- Deployment Guide: [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)

```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```
