-- ===================================================================
-- BABA FOOTWEAR — Supabase setup
-- Run this ONCE in your Supabase project:
--   Supabase Dashboard  ->  SQL Editor  ->  New query  ->  paste  ->  Run
-- It creates the tables, security rules, image storage and realtime.
-- ===================================================================

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id          text primary key,
  name        text not null,
  brand       text,
  category    text,
  price       integer not null default 0,
  mrp         integer not null default 0,
  rating      numeric default 4.5,
  reviews     integer default 0,
  badge       text default '',
  stock       integer default 0,
  emoji       text default '👟',
  image       text default '',
  colors      jsonb default '[]'::jsonb,
  sizes       jsonb default '[]'::jsonb,
  sold_out    jsonb default '[]'::jsonb,
  description text default '',
  features    jsonb default '[]'::jsonb,
  created_at  timestamptz default now()
);

-- ---------- ORDERS ----------
create table if not exists public.orders (
  id          text primary key,
  customer    jsonb not null,
  address     jsonb not null,
  items       jsonb not null,
  payment     text,
  totals      jsonb not null,
  status      text default 'new',
  partner_id  text,
  partner     jsonb,
  created_at  timestamptz default now()
);

-- ---------- DELIVERY PARTNERS ----------
create table if not exists public.delivery_partners (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text not null,
  area        text default '',
  active      boolean default true,
  created_at  timestamptz default now()
);

-- ===================================================================
-- ROW LEVEL SECURITY
-- Visitors (anon) can: view products, place an order.
-- Owner (any logged-in user) can: manage everything.
-- ===================================================================
alter table public.products          enable row level security;
alter table public.orders            enable row level security;
alter table public.delivery_partners enable row level security;

-- PRODUCTS: anyone can read; only logged-in owner can change
drop policy if exists "products_read"  on public.products;
drop policy if exists "products_write" on public.products;
create policy "products_read"  on public.products for select using (true);
create policy "products_write" on public.products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ORDERS: anyone can place an order; only owner can read/update/delete
drop policy if exists "orders_insert" on public.orders;
drop policy if exists "orders_manage" on public.orders;
create policy "orders_insert" on public.orders for insert with check (true);
create policy "orders_manage" on public.orders for select using (auth.role() = 'authenticated');
create policy "orders_update" on public.orders for update using (auth.role() = 'authenticated');
create policy "orders_delete" on public.orders for delete using (auth.role() = 'authenticated');

-- DELIVERY PARTNERS: only owner
drop policy if exists "partners_all" on public.delivery_partners;
create policy "partners_all" on public.delivery_partners for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ===================================================================
-- REALTIME — so new orders pop up live in the admin dashboard
-- ===================================================================
alter publication supabase_realtime add table public.orders;

-- ===================================================================
-- IMAGE STORAGE — public bucket for product photos
-- ===================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- anyone can view images; only owner can upload/change
drop policy if exists "images_read"   on storage.objects;
drop policy if exists "images_write"  on storage.objects;
create policy "images_read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "images_write" on storage.objects for all
  using (bucket_id = 'product-images' and auth.role() = 'authenticated')
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

-- ===================================================================
-- DONE ✅
-- Next:
--  1) Authentication -> Users -> Add user  (this is your owner login)
--  2) Project Settings -> API -> copy "Project URL" + "anon public" key
--  3) Paste them into assets/js/config.js
-- ===================================================================
