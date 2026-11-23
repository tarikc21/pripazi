-- Pripazi.ba – ocjene iz recenzija i oznaka za primjer podatke

-- Primjer (seed) podaci se mogu kasnije obrisati jednim upitom: where is_example
alter table public.profiles add column if not exists is_example boolean not null default false;
alter table public.listings add column if not exists is_example boolean not null default false;
grant select (is_example) on public.profiles to anon, authenticated;

-- Prosjek i broj ocjena po profilu (računa se iz stvarnih recenzija)
create or replace view public.profile_ratings
with (security_invoker = true) as
select
  reviewee_id as profile_id,
  round(avg(rating)::numeric, 2)::float8 as rating_avg,
  count(*)::int as rating_count
from public.reviews
group by reviewee_id;

grant select on public.profile_ratings to anon, authenticated;
