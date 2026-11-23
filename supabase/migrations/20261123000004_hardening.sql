-- Pripazi.ba – sigurnosna doterivanja (Supabase security advisors)

-- 1) Fiksan search_path za trigger funkcije
alter function public.set_updated_at() set search_path = '';
alter function public.set_deal_confirmed_at() set search_path = '';
alter function public.guard_deal_flags() set search_path = '';

-- 2) Trigger funkcije se ne pozivaju preko API-ja (/rest/v1/rpc), baza ih pokreće sama
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rate_limit_listings() from public, anon, authenticated;
revoke execute on function public.rate_limit_messages() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.set_deal_confirmed_at() from public, anon, authenticated;
revoke execute on function public.guard_deal_flags() from public, anon, authenticated;

-- 3) Pomoćne funkcije za RLS u privatnu šemu (nije izložena API-ju).
--    Pravila ih i dalje koriste: Postgres ih veže po ID-u funkcije, ne po imenu.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter function public.is_admin() set schema private;
alter function public.is_blocked() set schema private;
alter function public.is_participant(bigint) set schema private;

revoke execute on function private.is_admin(), private.is_blocked(), private.is_participant(bigint) from public;
grant execute on function private.is_admin(), private.is_blocked(), private.is_participant(bigint) to anon, authenticated;
