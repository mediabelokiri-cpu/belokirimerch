-- ==============================================================================
-- BELOKIRI® Database Migration 0002: Profiles, Addresses, Admin Roles & RBAC
-- ==============================================================================

-- 1. profiles (PRD Section 14)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (email);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 2. user_addresses (PRD Section 14)
create table if not exists public.user_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Primary',
  recipient_name text not null,
  whatsapp_number text not null,
  province text not null,
  city text not null,
  district text not null,
  full_address text not null,
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_addresses_user_id on public.user_addresses (user_id);

drop trigger if exists trg_user_addresses_updated_at on public.user_addresses;
create trigger trg_user_addresses_updated_at
  before update on public.user_addresses
  for each row execute function public.set_updated_at();

-- 3. admin_roles (PRD Section 13.7 & 14)
create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  role public.admin_role_type not null,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_roles_user_id on public.admin_roles (user_id);
create index if not exists idx_admin_roles_role on public.admin_roles (role);

drop trigger if exists trg_admin_roles_updated_at on public.admin_roles;
create trigger trg_admin_roles_updated_at
  before update on public.admin_roles
  for each row execute function public.set_updated_at();

-- Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name <> '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RBAC Helper Functions (Security Definer to avoid RLS recursion)
create or replace function public.get_user_admin_role(uid uuid)
returns public.admin_role_type
language sql
stable
security definer
set search_path = public
as $$
  select role from public.admin_roles where user_id = uid limit 1;
$$;

create or replace function public.is_super_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_roles where user_id = uid and role = 'SUPER_ADMIN'
  );
$$;

create or replace function public.is_admin_or_above(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_roles where user_id = uid and role in ('SUPER_ADMIN', 'ADMIN')
  );
$$;

create or replace function public.is_editor_or_above(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_roles where user_id = uid and role in ('SUPER_ADMIN', 'ADMIN', 'EDITOR')
  );
$$;
