-- ==============================================================================
-- BELOKIRI® Database Migration 0005: Journal, Lookbook, Community, Settings, Logs
-- ==============================================================================

-- 20. article_categories (PRD Section 10 & 14)
create table if not exists public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_article_categories_updated_at on public.article_categories;
create trigger trg_article_categories_updated_at
  before update on public.article_categories
  for each row execute function public.set_updated_at();

-- 21. articles (PRD Section 10 & 14)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.article_categories(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text,
  status public.article_status not null default 'draft',
  is_featured boolean not null default false,
  published_at timestamptz,
  scheduled_at timestamptz,
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_status_published on public.articles (status, published_at desc);
create index if not exists idx_articles_category on public.articles (category_id);

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- 22. lookbooks (PRD Section 11 & 14)
create table if not exists public.lookbooks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  cover_image_url text,
  gallery_images jsonb not null default '[]'::jsonb,
  collection_id uuid references public.collections(id) on delete set null,
  related_product_ids uuid[] not null default '{}',
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lookbooks_published on public.lookbooks (is_published, published_at desc);

drop trigger if exists trg_lookbooks_updated_at on public.lookbooks;
create trigger trg_lookbooks_updated_at
  before update on public.lookbooks
  for each row execute function public.set_updated_at();

-- 23. community_submissions (PRD Section 12 & 14)
create table if not exists public.community_submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_name text not null,
  contact_info text not null,
  title text not null,
  description text not null,
  artwork_path text not null,
  public_artwork_url text,
  status public.submission_status not null default 'pending',
  is_spotlight boolean not null default false,
  moderator_notes text,
  moderated_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_community_status_spotlight on public.community_submissions (status, is_spotlight, published_at desc);

drop trigger if exists trg_community_submissions_updated_at on public.community_submissions;
create trigger trg_community_submissions_updated_at
  before update on public.community_submissions
  for each row execute function public.set_updated_at();

-- 24. site_settings (PRD Section 13.6 & 14)
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_site_settings_key on public.site_settings (key);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 25. activity_logs (PRD Section 13.7, 14 & 15)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs (created_at desc);
create index if not exists idx_activity_logs_actor on public.activity_logs (actor_id);

drop trigger if exists trg_activity_logs_updated_at on public.activity_logs;
create trigger trg_activity_logs_updated_at
  before update on public.activity_logs
  for each row execute function public.set_updated_at();
