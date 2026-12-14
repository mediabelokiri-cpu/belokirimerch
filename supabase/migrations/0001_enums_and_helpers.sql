-- ==============================================================================
-- BELOKIRI® Database Migration 0001: Extensions, Enums, and Timestamp Helpers
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Admin Role Enum (PRD Section 13.7)
do $$ begin
  create type public.admin_role_type as enum ('SUPER_ADMIN', 'ADMIN', 'EDITOR');
exception
  when duplicate_object then null;
end $$;

-- Product Status Enum (PRD Section 6.1 & 13.2)
do $$ begin
  create type public.product_status as enum ('draft', 'active', 'archived');
exception
  when duplicate_object then null;
end $$;

-- Order Status Enum (PRD Section 8.6)
do $$ begin
  create type public.order_status as enum (
    'pending_payment',
    'payment_review',
    'paid',
    'processing',
    'shipped',
    'completed',
    'cancelled',
    'refunded'
  );
exception
  when duplicate_object then null;
end $$;

-- Payment Status Enum (PRD Section 8.4)
do $$ begin
  create type public.payment_status as enum (
    'pending',
    'paid',
    'failed',
    'expired',
    'refunded'
  );
exception
  when duplicate_object then null;
end $$;

-- Shipping Status Enum (PRD Section 8.5)
do $$ begin
  create type public.shipping_status as enum (
    'pending',
    'packed',
    'shipped',
    'in_transit',
    'delivered',
    'returned'
  );
exception
  when duplicate_object then null;
end $$;

-- Article Status Enum (PRD Section 10)
do $$ begin
  create type public.article_status as enum ('draft', 'scheduled', 'published');
exception
  when duplicate_object then null;
end $$;

-- Community Submission Status Enum (PRD Section 12)
do $$ begin
  create type public.submission_status as enum (
    'pending',
    'under_review',
    'approved',
    'rejected',
    'published'
  );
exception
  when duplicate_object then null;
end $$;

-- Order Source Enum (PRD Section 8.3 Hybrid Transaction)
do $$ begin
  create type public.order_source as enum ('website', 'whatsapp');
exception
  when duplicate_object then null;
end $$;

-- Automatic updated_at Trigger Function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
