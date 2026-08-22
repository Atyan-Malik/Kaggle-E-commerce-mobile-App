-- ============================================================
-- Kaggle Shopping App — Supabase Schema
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ---------- PROFILES ----------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  phone text,
  address text,
  city text,
  country text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- CATEGORIES ----------
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  icon text,
  created_at timestamptz default now()
);

-- ---------- PRODUCTS ----------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2),
  image_url text,
  images text[],
  category_id uuid references categories (id) on delete set null,
  stock integer not null default 0 check (stock >= 0),
  sizes text[],
  colors text[],
  rating numeric(2, 1) default 0,
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- ---------- CART ITEMS ----------
create table if not exists cart_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users (id) on delete cascade not null,
  product_id uuid references products (id) on delete cascade not null,
  quantity integer not null default 1 check (quantity > 0),
  size text,
  color text,
  created_at timestamptz default now()
);

-- ---------- ORDERS ----------
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users (id) on delete cascade not null,
  total numeric(10, 2) not null,
  status text not null default 'pending', -- pending | paid | payment_failed | shipped | delivered | cancelled
  payment_intent_id text,
  shipping_address jsonb,
  created_at timestamptz default now()
);

-- ---------- ORDER ITEMS ----------
create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders (id) on delete cascade not null,
  product_id uuid references products (id) on delete set null,
  quantity integer not null,
  price numeric(10, 2) not null,
  size text,
  color text
);

-- ---------- FUNCTION: decrement stock safely ----------
create or replace function decrement_stock(p_product_id uuid, p_quantity integer)
returns void as $$
begin
  update products
  set stock = greatest(stock - p_quantity, 0)
  where id = p_product_id;
end;
$$ language plpgsql;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table profiles enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table products enable row level security;
alter table categories enable row level security;

-- Profiles: users can only read/update their own row
create policy "Profiles are viewable by owner" on profiles
  for select using (auth.uid() = id);
create policy "Profiles are editable by owner" on profiles
  for update using (auth.uid() = id);
create policy "Profiles are insertable by owner" on profiles
  for insert with check (auth.uid() = id);

-- Products & categories: publicly readable (it's a storefront)
create policy "Products are publicly readable" on products
  for select using (true);
create policy "Categories are publicly readable" on categories
  for select using (true);

-- Cart items: only the owner can see/manage their cart
create policy "Users manage their own cart" on cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders: only the owner can see their orders
create policy "Users view their own orders" on orders
  for select using (auth.uid() = user_id);
create policy "Users insert their own orders" on orders
  for insert with check (auth.uid() = user_id);

-- Order items: readable if you own the parent order
create policy "Users view their own order items" on order_items
  for select using (
    exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
  );

-- ============================================================
-- SEED DATA (optional — sample categories & products)
-- ============================================================
insert into categories (name, icon) values
  ('Sneakers', '👟'),
  ('Apparel', '👕'),
  ('Accessories', '⌚'),
  ('Bags', '👜')
on conflict (name) do nothing;

insert into products (name, description, price, compare_at_price, image_url, category_id, stock, sizes, colors, rating, is_featured)
select
  'Aero Runner Sneaker', 'Lightweight everyday running sneaker with breathable mesh upper.', 89.99, 119.99,
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
  (select id from categories where name = 'Sneakers'), 40,
  array['7','8','9','10','11'], array['Black','White','Red'], 4.6, true
where not exists (select 1 from products where name = 'Aero Runner Sneaker');

insert into products (name, description, price, image_url, category_id, stock, sizes, colors, rating, is_featured)
select
  'Essential Crewneck Tee', 'Soft cotton crewneck for everyday wear.', 24.99,
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
  (select id from categories where name = 'Apparel'), 100,
  array['S','M','L','XL'], array['Black','Grey','Navy'], 4.4, true
where not exists (select 1 from products where name = 'Essential Crewneck Tee');

insert into products (name, description, price, image_url, category_id, stock, colors, rating, is_featured)
select
  'Minimalist Leather Watch', 'Slim analog watch with genuine leather strap.', 129.99,
  'https://images.unsplash.com/photo-1524805444758-089113d48a6d',
  (select id from categories where name = 'Accessories'), 25,
  array['Brown','Black'], 4.8, true
where not exists (select 1 from products where name = 'Minimalist Leather Watch');

insert into products (name, description, price, image_url, category_id, stock, colors, rating)
select
  'Canvas Weekender Bag', 'Durable canvas travel bag with leather trim.', 74.99,
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
  (select id from categories where name = 'Bags'), 15,
  array['Khaki','Black'], 4.5
where not exists (select 1 from products where name = 'Canvas Weekender Bag');
