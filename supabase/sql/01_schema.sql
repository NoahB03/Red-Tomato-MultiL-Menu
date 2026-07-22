-- ============================================
-- Red Tomato Menu — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Menu items: one row per dish
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  section text,
  sort_order integer not null default 0,
  price numeric(10,2) not null default 0,
  allergens text[] not null default '{}',
  -- translations shape: {"en":{"name":"...","description":"..."}, "ms":{...}, "zh":{...}, ...}
  translations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Restaurant-level settings (single row, id is always 1)
create table restaurant_settings (
  id int primary key default 1,
  restaurant_name text not null default 'Red Tomato',
  constraint single_row_settings check (id = 1)
);
insert into restaurant_settings (id, restaurant_name) values (1, 'Red Tomato');

-- Admin PIN, stored as a bcrypt hash. No client (anon or authenticated) can
-- read or write this table — only the server, using the service_role key,
-- which bypasses RLS entirely. This table intentionally has NO policies.
create table admin_pin (
  id int primary key default 1,
  pin_hash text not null,
  constraint single_row_pin check (id = 1)
);

-- ============================================
-- Row Level Security
-- ============================================

alter table menu_items enable row level security;
alter table restaurant_settings enable row level security;
alter table admin_pin enable row level security;

-- Anyone (guests, no login) can read the menu and restaurant name
create policy "public can read menu_items"
  on menu_items for select
  using (true);

create policy "public can read restaurant_settings"
  on restaurant_settings for select
  using (true);

-- Only a logged-in session (the hidden admin account, unlocked via PIN)
-- can insert/update/delete menu items or change settings
create policy "authenticated can write menu_items"
  on menu_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "authenticated can update restaurant_settings"
  on restaurant_settings for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- admin_pin has RLS enabled with zero policies defined above,
-- which means: nobody using the anon or authenticated key can
-- read or write it, ever. Only server-side code using the
-- service_role key (which we'll use in an Edge Function) can touch it.
