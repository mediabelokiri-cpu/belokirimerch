# BELOKIRI® Official Website

> **Melawan Seperlunya, Jualan Selamanya.**  
> Independent Dark Streetwear E-Commerce, Journal & Creative Community Platform.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Server Components)
- **Styling:** Tailwind CSS v4 + BELOKIRI® Dark Streetwear Design System (`#080808` / `#FFFFFF` / `#C92828`)
- **Icons:** `lucide-react`
- **Validation:** `zod`
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Hosting:** Vercel + GitHub

---

## Project Structure

```text
├── src/
│   ├── app/                  # App Router pages, layouts, API route handlers
│   ├── components/           # UI primitives, auth forms, layout & domain components
│   ├── config/               # Environment & site constants
│   ├── lib/
│   │   ├── supabase/         # Browser, Server SSR, Admin service-role & session helpers
│   │   ├── utils/            # Formatting & safe redirect utilities
│   │   └── validations/      # Zod schemas
│   ├── services/             # Server-side business logic & auth guards
│   ├── types/                # PostgreSQL & domain TypeScript interfaces
│   └── proxy.ts              # Next.js 16 request proxy (session refresh & route guards)
├── supabase/
│   ├── migrations/           # Ordered SQL migrations (25 tables, RLS, RPC, storage)
│   └── seed.sql              # Non-sensitive baseline categories & site_settings
├── docs/
│   └── DEPLOYMENT.md         # Supabase, GitHub & Vercel setup instructions
├── .env.example
└── .gitignore
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your **development** Supabase project credentials:
   ```bash
   cp .env.example .env.local
   ```

3. **Apply Supabase database migrations & seed:**
   Run all SQL files in `supabase/migrations/` in numeric order (`0001` through `0007`), followed by `supabase/seed.sql` via Supabase CLI (`supabase db push`) or the Supabase SQL Editor.

4. **Assign initial `SUPER_ADMIN` role:**
   Register your admin user via `/account/register`, then insert their `user_id` into `public.admin_roles` with role `'SUPER_ADMIN'` from the Supabase SQL Editor.

5. **Run development server:**
   ```bash
   npm run dev
   ```

---

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```
