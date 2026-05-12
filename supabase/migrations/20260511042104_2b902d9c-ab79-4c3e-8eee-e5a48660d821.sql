
-- ENUMS
create type public.app_role as enum ('admin', 'muuzaji', 'mteja');
create type public.order_status as enum ('mpya', 'imethibitishwa', 'inasafirishwa', 'imekamilika', 'imeghairiwa');
create type public.payment_method as enum ('mpesa', 'halopesa', 'cash');

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  jina_kamili text,
  simu text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- USER ROLES
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','muuzaji'))
$$;

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  jina text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;

-- PRODUCTS
create table public.products (
  id uuid primary key default gen_random_uuid(),
  jina text not null,
  maelezo text,
  category_id uuid references public.categories(id) on delete set null,
  bei_mteja numeric(12,2) not null check (bei_mteja >= 0),
  bei_muuzaji numeric(12,2) not null check (bei_muuzaji >= 0),
  stock integer not null default 0 check (stock >= 0),
  picha_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
create index on public.products (category_id);
create index on public.products (is_active);

-- ORDERS
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status public.order_status not null default 'mpya',
  jumla numeric(12,2) not null default 0,
  jina_mteja text,
  simu_mteja text,
  anwani text,
  maelezo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create index on public.orders (user_id);
create index on public.orders (status);

-- ORDER ITEMS
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  jina text not null,
  bei numeric(12,2) not null,
  idadi integer not null check (idadi > 0),
  jumla_ndogo numeric(12,2) not null
);
alter table public.order_items enable row level security;
create index on public.order_items (order_id);

-- PAYMENT PROOFS
create table public.payment_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  njia public.payment_method not null,
  kiasi numeric(12,2) not null,
  reference text,
  screenshot_url text,
  imethibitishwa boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.payment_proofs enable row level security;

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- Auto-create profile + default role on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, jina_kamili, simu)
  values (new.id, new.raw_user_meta_data->>'jina_kamili', new.raw_user_meta_data->>'simu');
  insert into public.user_roles (user_id, role) values (new.id, 'mteja');
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ RLS POLICIES ============

-- profiles
create policy "Profiles: own select" on public.profiles for select using (auth.uid() = id);
create policy "Profiles: staff select all" on public.profiles for select using (public.is_staff(auth.uid()));
create policy "Profiles: own update" on public.profiles for update using (auth.uid() = id);
create policy "Profiles: own insert" on public.profiles for insert with check (auth.uid() = id);

-- user_roles
create policy "Roles: own select" on public.user_roles for select using (auth.uid() = user_id);
create policy "Roles: admin select all" on public.user_roles for select using (public.has_role(auth.uid(),'admin'));
create policy "Roles: admin manage" on public.user_roles for all using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- categories: public read, staff write
create policy "Categories: public read" on public.categories for select using (true);
create policy "Categories: staff write" on public.categories for all using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- products: public read active, staff manage all
create policy "Products: public read" on public.products for select using (true);
create policy "Products: staff insert" on public.products for insert with check (public.is_staff(auth.uid()));
create policy "Products: staff update" on public.products for update using (public.is_staff(auth.uid()));
create policy "Products: staff delete" on public.products for delete using (public.is_staff(auth.uid()));

-- orders
create policy "Orders: own select" on public.orders for select using (auth.uid() = user_id);
create policy "Orders: staff select all" on public.orders for select using (public.is_staff(auth.uid()));
create policy "Orders: own insert" on public.orders for insert with check (auth.uid() = user_id);
create policy "Orders: staff update" on public.orders for update using (public.is_staff(auth.uid()));

-- order_items
create policy "OrderItems: own select" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff(auth.uid())))
);
create policy "OrderItems: own insert" on public.order_items for insert with check (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy "OrderItems: staff manage" on public.order_items for all using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- payment_proofs
create policy "Proofs: own select" on public.payment_proofs for select using (auth.uid() = user_id or public.is_staff(auth.uid()));
create policy "Proofs: own insert" on public.payment_proofs for insert with check (auth.uid() = user_id);
create policy "Proofs: staff update" on public.payment_proofs for update using (public.is_staff(auth.uid()));

-- ============ STORAGE BUCKETS ============
insert into storage.buckets (id, name, public) values ('products','products', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('payment-proofs','payment-proofs', false) on conflict do nothing;

-- products bucket: public read, staff write
create policy "Products bucket: public read" on storage.objects for select using (bucket_id = 'products');
create policy "Products bucket: staff insert" on storage.objects for insert with check (bucket_id = 'products' and public.is_staff(auth.uid()));
create policy "Products bucket: staff update" on storage.objects for update using (bucket_id = 'products' and public.is_staff(auth.uid()));
create policy "Products bucket: staff delete" on storage.objects for delete using (bucket_id = 'products' and public.is_staff(auth.uid()));

-- payment-proofs bucket: user uploads to own folder; staff read all
create policy "Proofs bucket: own read" on storage.objects for select using (
  bucket_id = 'payment-proofs' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_staff(auth.uid()))
);
create policy "Proofs bucket: own insert" on storage.objects for insert with check (
  bucket_id = 'payment-proofs' and auth.uid()::text = (storage.foldername(name))[1]
);
