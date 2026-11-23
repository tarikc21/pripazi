-- Pripazi.ba – početna šema (PLAN.md tačka 6)

-- ---------- Tipovi ----------
create type public.user_role as enum ('trazim', 'nudim', 'oboje');
create type public.listing_type as enum ('trazim', 'nudim');
create type public.frequency as enum ('jednom', 'sedmicno', 'mjesecno', 'po_dogovoru');
create type public.currency as enum ('KM', 'EUR');
create type public.listing_status as enum ('aktivan', 'pauziran', 'obrisan');
create type public.verification_status as enum ('na_cekanju', 'odobreno', 'odbijeno');
create type public.report_status as enum ('otvorena', 'potvrdjena', 'odbacena');

-- ---------- Gradovi ----------
create table public.cities (
  slug text primary key,
  name text not null,
  locative text not null,
  sort_order int not null default 0
);

-- ---------- Kategorije ----------
create table public.categories (
  id serial primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  icon text not null,
  sort_order int not null default 0
);

-- ---------- Profili ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  avatar_url text,
  role public.user_role not null default 'trazim',
  city text references public.cities (slug),
  country char(2) not null default 'BA',
  bio text not null default '' check (char_length(bio) <= 2000),
  languages text[] not null default '{}',
  phone text,
  phone_verified boolean not null default false,
  id_verified boolean not null default false,
  is_admin boolean not null default false,
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Telefon je privatan: javni pogled bez kolone phone (PLAN.md 7.4)
create view public.public_profiles
with (security_invoker = true) as
select
  id, full_name, avatar_url, role, city, country, bio, languages,
  phone_verified, id_verified, created_at
from public.profiles
where is_blocked = false;

-- ---------- Oglasi ----------
create table public.listings (
  id bigserial primary key,
  slug text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.listing_type not null,
  category_id int not null references public.categories (id),
  title text not null check (char_length(title) between 5 and 120),
  description text not null check (char_length(description) between 20 and 5000),
  city text not null references public.cities (slug),
  frequency public.frequency not null default 'po_dogovoru',
  price_min numeric(10, 2) check (price_min >= 0),
  price_max numeric(10, 2) check (price_max >= 0),
  currency public.currency not null default 'KM',
  images text[] not null default '{}' check (cardinality(images) <= 5),
  status public.listing_status not null default 'aktivan',
  is_featured boolean not null default false,
  featured_until timestamptz,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (price_max is null or price_min is null or price_max >= price_min)
);

create index listings_browse_idx on public.listings (type, status, category_id, city, created_at desc);
create index listings_user_idx on public.listings (user_id);

-- ---------- Razgovori i poruke ----------
create table public.conversations (
  id bigserial primary key,
  listing_id bigint references public.listings (id) on delete set null,
  user_a uuid not null references public.profiles (id) on delete cascade,
  user_b uuid not null references public.profiles (id) on delete cascade,
  a_confirmed_deal boolean not null default false,
  b_confirmed_deal boolean not null default false,
  deal_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  check (user_a <> user_b),
  unique (listing_id, user_a, user_b)
);

create table public.messages (
  id bigserial primary key,
  conversation_id bigint not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

-- ---------- Recenzije ----------
create table public.reviews (
  id bigserial primary key,
  conversation_id bigint not null references public.conversations (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  text text not null default '' check (char_length(text) <= 2000),
  reply_text text check (char_length(reply_text) <= 2000),
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  unique (conversation_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);

create index reviews_reviewee_idx on public.reviews (reviewee_id);

-- ---------- Verifikacija ----------
create table public.verification_requests (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  id_image_path text,   -- privatni bucket "verifikacija", briše se nakon pregleda
  selfie_path text,
  status public.verification_status not null default 'na_cekanju',
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- ---------- Prijave ----------
create table public.reports (
  id bigserial primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  listing_id bigint references public.listings (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  review_id bigint references public.reviews (id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 1000),
  status public.report_status not null default 'otvorena',
  created_at timestamptz not null default now(),
  check (num_nonnulls(listing_id, user_id, review_id) = 1)
);

-- ---------- Pomoćne funkcije i triggeri ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger listings_updated_at before update on public.listings
for each row execute function public.set_updated_at();

-- Novi korisnik → profil (ime, uloga, grad/država iz registracije)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Nepoznate vrijednosti iz forme se ignorišu, da registracija nikad ne pukne zbog njih
  insert into public.profiles (id, full_name, avatar_url, role, city, country)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), 80),
    new.raw_user_meta_data ->> 'avatar_url',
    case
      when new.raw_user_meta_data ->> 'role' in ('trazim', 'nudim', 'oboje')
        then (new.raw_user_meta_data ->> 'role')::public.user_role
      else 'trazim'
    end,
    (select c.slug from public.cities c where c.slug = new.raw_user_meta_data ->> 'city'),
    case
      when upper(new.raw_user_meta_data ->> 'country') ~ '^[A-Z]{2}$'
        then upper(new.raw_user_meta_data ->> 'country')
      else 'BA'
    end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Kad obje strane potvrde dogovor, zapiši vrijeme (recenzija se otključava 24 h kasnije, PLAN.md 7.2)
create or replace function public.set_deal_confirmed_at()
returns trigger language plpgsql as $$
begin
  if new.a_confirmed_deal and new.b_confirmed_deal and new.deal_confirmed_at is null then
    new.deal_confirmed_at := now();
  end if;
  return new;
end $$;

create trigger conversations_deal_confirmed before update on public.conversations
for each row execute function public.set_deal_confirmed_at();
