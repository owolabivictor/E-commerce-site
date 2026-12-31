-- CATEGORIES: the sections of the store (Back to School, Clothing...)
create table categories (
  -- a number the database fills in itself: 1, 2, 3...
  id bigint generated always as identity primary key,
  -- the category name; it can never be empty
  name text not null,
  -- the date and time the row was created, filled in automatically
  created_at timestamptz not null default now()
);

-- Stops two categories with the same name, ignoring capitals,
-- so "Shoes" and "shoes" can't both exist
create unique index categories_name_unique on categories (lower(name));


-- PRODUCTS: every item in the store
create table products (
  id bigint generated always as identity primary key,
  name text not null,
  -- description is optional, because it has no "not null"
  description text,
  -- exact number with 2 decimals (right for money); must be more than 0
  price numeric(12, 2) not null check (price > 0),
  -- how many are in stock: a whole number, 0 or more, starts at 0
  quantity integer not null default 0 check (quantity >= 0),
  -- the web address of the photo, and its alt text
  image_url text,
  alt text,
  -- which category it belongs to: must match a real row in categories
  category_id bigint not null references categories (id),
  -- true = shown in the store, false = hidden
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);


-- PROFILES: one row per account, saying whether that account is an admin
create table profiles (
  -- same id as the login account in auth.users, which Supabase manages
  id uuid primary key references auth.users (id) on delete cascade,
  -- everyone starts as a normal customer, not an admin
  is_admin boolean not null default false
);