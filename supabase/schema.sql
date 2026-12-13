-- =====================================================================
-- DOI GHOR (দই ঘর) - PostgreSQL / Supabase Schema
-- Artisanal Yogurt & Curd E-Commerce Web App
-- =====================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- =====================================================================
-- 1. PROFILES TABLE (Extends Supabase auth.users)
-- =====================================================================
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    name text not null,
    email text unique not null,
    phone text not null,
    address text,
    role text not null default 'member' check (role in ('member', 'admin')),
    membership_tier text not null default 'classic' check (membership_tier in ('classic', 'gold', 'royal')),
    discount_percent numeric(5,2) not null default 0.00,
    loyalty_points integer not null default 0,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.profiles is 'Stores customer and admin profiles linked to Supabase auth users.';

-- =====================================================================
-- 2. PRODUCTS TABLE
-- =====================================================================
create table if not exists public.products (
    id text primary key,
    slug text unique not null,
    name jsonb not null, -- bilingual { bn, en }
    description jsonb not null, -- bilingual { bn, en }
    category text not null check (category in ('mishti', 'tok', 'shahi', 'diet', 'cup')),
    badge jsonb, -- bilingual { bn, en }
    image_url text not null,
    featured boolean not null default false,
    active boolean not null default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.products is 'Catalog of Doi Ghor artisanal yogurt products with bilingual names & descriptions.';

-- =====================================================================
-- 3. PRODUCT VARIANTS TABLE
-- =====================================================================
create table if not exists public.product_variants (
    id text primary key,
    product_id text not null references public.products(id) on delete cascade,
    label jsonb not null, -- bilingual { bn, en }
    weight_grams integer not null,
    price numeric(10,2) not null,
    stock integer not null default 0
);

comment on table public.product_variants is 'Variants (weights, packaging sizes, prices, and stock) for each product.';

-- =====================================================================
-- 4. ORDERS TABLE
-- =====================================================================
create table if not exists public.orders (
    id text primary key,
    order_number text unique not null,
    user_id uuid references public.profiles(id) on delete set null,
    customer_name text not null,
    customer_phone text not null,
    customer_email text,
    delivery_address text not null,
    delivery_area text not null check (delivery_area in ('inside_dhaka', 'outside_dhaka')),
    delivery_note text,
    items jsonb not null, -- Array of cart items snapshots
    subtotal numeric(10,2) not null,
    member_discount numeric(10,2) not null default 0.00,
    delivery_fee numeric(10,2) not null,
    total numeric(10,2) not null,
    points_earned integer not null default 0,
    payment_method text not null check (payment_method in ('cod', 'bkash', 'nagad', 'sslcommerz')),
    payment_status text not null check (payment_status in ('pending', 'demo_authorized', 'paid')),
    payment_reference text,
    order_status text not null check (order_status in ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.orders is 'Customer orders with items snapshot, payment status, and fulfillment workflow state.';

-- =====================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone." on public.profiles
    for select using (true);

create policy "Users can update their own profile." on public.profiles
    for update using (auth.uid() = id);

-- Products & Variants Policies (Public read, Admin write)
create policy "Products are viewable by everyone." on public.products
    for select using (true);

create policy "Product variants are viewable by everyone." on public.product_variants
    for select using (true);

-- Orders Policies (Users view own orders, Admins view all)
create policy "Users can view their own orders." on public.orders
    for select using (auth.uid() = user_id or auth.jwt() ->> 'role' = 'admin');

create policy "Users can create orders." on public.orders
    for insert with check (true);

-- =====================================================================
-- 6. HELPER FUNCTIONS & TRIGGERS
-- =====================================================================

-- Automatically create profile record on signup
create or function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email, phone, role, membership_tier, discount_percent, loyalty_points)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', 'Valued Customer'),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'member',
    'classic',
    0.00,
    50
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
