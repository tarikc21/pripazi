-- Pripazi.ba – izričita prava za uloge anon i authenticated.
-- Novi Supabase projekti ne daju tabelama automatska prava, pa ih ovdje dajemo
-- samo onoliko koliko treba. RLS pravila (20261121000002_rls.sql) i dalje
-- odlučuju KOJE redove ko vidi i mijenja.
--
-- Napomena: admin radnje (id_verified, is_blocked, is_featured, views…) rade se
-- sa servera preko service role ključa, nikad direktno iz browsera.

grant usage on schema public to anon, authenticated;

-- Javni šifarnici
grant select on public.cities, public.categories to anon, authenticated;

-- Profili: kolone za čitanje su već date u RLS migraciji (bez telefona i admin zastavica)
grant select on public.public_profiles to anon, authenticated;

-- Oglasi: svi čitaju (RLS: samo aktivni), prijavljeni pišu svoje
grant select on public.listings to anon, authenticated;
grant delete on public.listings to authenticated;

-- Recenzije: svi čitaju, prijavljeni pišu (RLS: samo nakon dogovora + 24 h)
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to authenticated;

-- Razgovori i poruke: samo prijavljeni (RLS: samo učesnici)
grant select, insert on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;

-- Verifikacija i prijave: samo prijavljeni (RLS: vlasnik ili admin)
grant select, insert on public.verification_requests to authenticated;
grant select, insert on public.reports to authenticated;
grant update (status) on public.reports to authenticated;

-- Sekvence za nove redove
grant usage, select on sequence
  public.listings_id_seq,
  public.conversations_id_seq,
  public.messages_id_seq,
  public.reviews_id_seq,
  public.verification_requests_id_seq,
  public.reports_id_seq
to authenticated;

-- Funkcije: pomoćne za RLS smiju svi, telefon samo prijavljeni (svoj)
grant execute on function public.is_admin(), public.is_blocked(), public.is_participant(bigint) to anon, authenticated;
revoke execute on function public.get_my_phone() from public, anon;
grant execute on function public.get_my_phone() to authenticated;
