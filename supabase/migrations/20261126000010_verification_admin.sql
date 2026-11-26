-- Pripazi.ba – verifikacija lične karte i admin panel (PLAN.md 7.1)
--
-- Slike su u privatnom bucketu „verifikacija” (pravila za storage su u 20261121000002_rls.sql:
-- korisnik piše samo u svoj folder, čitaju i brišu vlasnik i admin).
-- Admin radnje rade s admin računom preko provjere u bazi (private.is_admin), bez service role ključa.

-- ---------- Zahtjevi za verifikaciju ----------
-- Korisnik šalje samo putanje svojih slika; status, napomenu i datum pregleda mijenja samo admin.
revoke insert on public.verification_requests from authenticated;
grant insert (user_id, id_image_path, selfie_path) on public.verification_requests to authenticated;

drop policy if exists "verification_insert" on public.verification_requests;
create policy "verification_insert" on public.verification_requests for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'na_cekanju'
    and not private.is_blocked()
    and id_image_path like auth.uid()::text || '/%'
    and selfie_path like auth.uid()::text || '/%'
  );

-- Najviše jedan zahtjev na čekanju po korisniku
create unique index if not exists verification_one_pending
  on public.verification_requests (user_id) where status = 'na_cekanju';

create index if not exists verification_requests_status_idx
  on public.verification_requests (status, created_at);

-- ---------- Admin ----------
-- Da li je prijavljeni korisnik admin (za prikaz admin panela). Kolona is_admin nije javna.
create or replace function public.am_i_admin()
returns boolean language sql stable security invoker set search_path = '' as $$
  select private.is_admin();
$$;

revoke execute on function public.am_i_admin() from public, anon;
grant execute on function public.am_i_admin() to authenticated;

-- Pregled zahtjeva odjednom: status, napomena, datum, bedž na profilu i brisanje putanja do slika.
-- Same slike briše aplikacija preko Storage API-ja prije ovog poziva (fajlovi se ne brišu iz SQL-a).
create or replace function public.admin_review_verification(p_request_id bigint, p_approve boolean, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid;
begin
  if not private.is_admin() then
    raise exception 'Samo administrator može pregledati zahtjeve' using errcode = '42501';
  end if;

  update public.verification_requests
     set status = (case when p_approve then 'odobreno' else 'odbijeno' end)::public.verification_status,
         admin_note = nullif(left(trim(coalesce(p_note, '')), 500), ''),
         reviewed_at = now(),
         id_image_path = null,
         selfie_path = null
   where id = p_request_id and status = 'na_cekanju'
   returning user_id into v_user;

  if v_user is null then
    raise exception 'Zahtjev ne postoji ili je već pregledan';
  end if;

  if p_approve then
    update public.profiles set id_verified = true where id = v_user;
  end if;
end $$;

revoke execute on function public.admin_review_verification(bigint, boolean, text) from public, anon;
grant execute on function public.admin_review_verification(bigint, boolean, text) to authenticated;
