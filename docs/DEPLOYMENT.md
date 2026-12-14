# BELOKIRI® Deployment & Infrastructure Guide

## 1. Supabase Setup (Development vs Production)

Maintain **separate** Supabase projects for Preview/Development and Production:

1. Create Supabase project(s) in the Supabase Dashboard.
2. Execute `supabase/migrations/0001_enums_and_helpers.sql` through `0007_transactional_functions_and_storage.sql` in order.
3. Execute `supabase/seed.sql` to populate the 7 official Journal categories and default `site_settings`.
4. Verify in Supabase Dashboard → **Storage** that the 5 buckets exist:
   - `product-images` (public)
   - `journal-images` (public)
   - `lookbook-images` (public)
   - `brand-assets` (public)
   - `community-submissions` (private)
5. Under **Authentication → URL Configuration**:
   - **Site URL:** `https://your-production-domain.com`
   - **Redirect URLs:**
     - `http://localhost:3000/api/auth/callback`
     - `https://*.vercel.app/api/auth/callback`
     - `https://your-production-domain.com/api/auth/callback`

---

## 2. GitHub Repository Setup

1. Ensure `.env.local` is ignored (`.gitignore` already excludes `.env*` while keeping `!.env.example`).
2. Create an empty repository on GitHub and push:
   ```bash
   git add .
   git commit -m "chore: phase 1 project foundation"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
3. Use feature branches (`feat/phase-2-public-website`, etc.) for subsequent phases and verify preview builds before merging to `main`.

---

## 3. Vercel Deployment Setup

1. Import the GitHub repository in Vercel (`Framework Preset: Next.js`).
2. Configure **Environment Variables** separately for **Preview** (dev Supabase) and **Production** (prod Supabase):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Server-only)*
   - `NEXT_PUBLIC_SITE_URL` *(Set to exact deployment domain)*
   - `WHATSAPP_NUMBER` *(International format without `+`, e.g., `628xxxxxxxxxx`)*
3. Verify `/api/health` returns `{"status":"ok","supabaseConfigured":true}` after deployment.
