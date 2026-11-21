-- Pripazi.ba – Row Level Security, prava na kolone i storage (PLAN.md 6 i 7.4)

-- ---------- Pomoćne funkcije ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_blocked()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select is_blocked from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_participant(conv_id bigint)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversations c
    where c.id = conv_id and auth.uid() in (c.user_a, c.user_b)
  );
$$;

alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.verification_requests enable row level security;
alter table public.reports enable row level security;

-- ---------- Gradovi i kategorije: svi čitaju, admin mijenja ----------
create policy "cities_read" on public.cities for select using (true);
create policy "cities_admin" on public.cities for all using (public.is_admin()) with check (public.is_admin());
create policy "categories_read" on public.categories for select using (true);
create policy "categories_admin" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Profili ----------
-- Telefon i admin zastavice nisu javne: prava na kolone umjesto cijele tabele.
revoke select, insert, update on public.profiles from anon, authenticated;
grant select (id, full_name, avatar_url, role, city, country, bio, languages,
              phone_verified, id_verified, is_blocked, created_at)
  on public.profiles to anon, authenticated;
-- Korisnik smije mijenjati samo ova polja; id_verified, phone_verified, is_admin, is_blocked mijenja samo server/admin.
grant update (full_name, avatar_url, role, city, country, bio, languages, phone)
  on public.profiles to authenticated;

create policy "profiles_read" on public.profiles for select
  using (is_blocked = false or id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- Vlasnik čita svoj telefon preko funkcije (kolona phone nije u javnom grantu)
create or replace function public.get_my_phone()
returns text language sql stable security definer set search_path = '' as $$
  select phone from public.profiles where id = auth.uid();
$$;

-- ---------- Oglasi ----------
revoke insert, update on public.listings from anon, authenticated;
grant insert (slug, user_id, type, category_id, title, description, city, frequency,
              price_min, price_max, currency, images, status)
  on public.listings to authenticated;
grant update (slug, type, category_id, title, description, city, frequency,
              price_min, price_max, currency, images, status)
  on public.listings to authenticated;

create policy "listings_read_active" on public.listings for select
  using (
    (status = 'aktivan' and exists (select 1 from public.profiles p where p.id = user_id and not p.is_blocked))
    or user_id = auth.uid()
    or public.is_admin()
  );
create policy "listings_insert_own" on public.listings for insert to authenticated
  with check (user_id = auth.uid() and not public.is_blocked());
create policy "listings_update_own" on public.listings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and not public.is_blocked());
create policy "listings_delete_own" on public.listings for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "listings_admin" on public.listings for update
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Razgovori ----------
revoke update on public.conversations from anon, authenticated;
grant update (a_confirmed_deal, b_confirmed_deal) on public.conversations to authenticated;

create policy "conversations_read" on public.conversations for select to authenticated
  using (auth.uid() in (user_a, user_b) or public.is_admin());
create policy "conversations_insert" on public.conversations for insert to authenticated
  with check (auth.uid() in (user_a, user_b) and not public.is_blocked());
create policy "conversations_update" on public.conversations for update to authenticated
  using (auth.uid() in (user_a, user_b)) with check (auth.uid() in (user_a, user_b));

-- Svaka strana smije potvrditi (ili povući) samo svoju potvrdu dogovora
create or replace function public.guard_deal_flags()
returns trigger language plpgsql as $$
begin
  if auth.uid() = old.user_a and new.b_confirmed_deal is distinct from old.b_confirmed_deal then
    raise exception 'Ne možeš potvrditi dogovor u ime druge strane';
  end if;
  if auth.uid() = old.user_b and new.a_confirmed_deal is distinct from old.a_confirmed_deal then
    raise exception 'Ne možeš potvrditi dogovor u ime druge strane';
  end if;
  -- Nakon što su obje strane potvrdile, dogovor se ne može povući (recenzije zavise od njega)
  if old.deal_confirmed_at is not null
     and (not new.a_confirmed_deal or not new.b_confirmed_deal) then
    raise exception 'Dogovor je već potvrđen';
  end if;
  return new;
end $$;

create trigger conversations_guard_deal before update on public.conversations
for each row execute function public.guard_deal_flags();

-- ---------- Poruke ----------
revoke update on public.messages from anon, authenticated;
grant update (read_at) on public.messages to authenticated;

create policy "messages_read" on public.messages for select to authenticated
  using (public.is_participant(conversation_id) or public.is_admin());
create policy "messages_insert" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_participant(conversation_id) and not public.is_blocked());
create policy "messages_mark_read" on public.messages for update to authenticated
  using (public.is_participant(conversation_id) and sender_id <> auth.uid())
  with check (public.is_participant(conversation_id) and sender_id <> auth.uid());

-- ---------- Recenzije (PLAN.md 7.2) ----------
revoke update, delete on public.reviews from anon, authenticated;
grant update (reply_text, replied_at) on public.reviews to authenticated;

create policy "reviews_read" on public.reviews for select using (true);
create policy "reviews_insert" on public.reviews for insert to authenticated
  with check (
    reviewer_id = auth.uid()
    and not public.is_blocked()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and c.a_confirmed_deal and c.b_confirmed_deal
        and c.deal_confirmed_at <= now() - interval '24 hours'
        and (
          (c.user_a = auth.uid() and c.user_b = reviewee_id)
          or (c.user_b = auth.uid() and c.user_a = reviewee_id)
        )
    )
  );
-- Vlasnik profila odgovara jednom (USING gleda staru vrijednost: reply_text mora biti prazan)
create policy "reviews_reply_once" on public.reviews for update to authenticated
  using (reviewee_id = auth.uid() and reply_text is null)
  with check (reviewee_id = auth.uid());
-- Recenzije se ne brišu (nema delete politike); admin rješava preko prijava.

-- ---------- Verifikacija ----------
revoke update on public.verification_requests from anon, authenticated;
grant update (status, admin_note, reviewed_at, id_image_path, selfie_path)
  on public.verification_requests to authenticated;

create policy "verification_read" on public.verification_requests for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "verification_insert" on public.verification_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'na_cekanju');
create policy "verification_admin" on public.verification_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Prijave ----------
create policy "reports_insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'otvorena');
create policy "reports_read" on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());
create policy "reports_admin" on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Rate limit protiv spama (PLAN.md 7.4) ----------
create or replace function public.rate_limit_messages()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages
      where sender_id = new.sender_id and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Previše poruka. Pokušaj ponovo za minutu.';
  end if;
  return new;
end $$;

create trigger messages_rate_limit before insert on public.messages
for each row execute function public.rate_limit_messages();

create or replace function public.rate_limit_listings()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.listings
      where user_id = new.user_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Možeš objaviti najviše 10 oglasa dnevno.';
  end if;
  return new;
end $$;

create trigger listings_rate_limit before insert on public.listings
for each row execute function public.rate_limit_listings();

-- ---------- Storage ----------
-- Javne slike oglasa i avatari; lične karte u PRIVATNOM bucketu.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('oglasi', 'oglasi', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatari', 'avatari', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('verifikacija', 'verifikacija', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Svaki korisnik piše samo u svoj folder: <bucket>/<user_id>/...
create policy "storage_public_read" on storage.objects for select
  using (bucket_id in ('oglasi', 'avatari'));
create policy "storage_own_write" on storage.objects for insert to authenticated
  with check (bucket_id in ('oglasi', 'avatari', 'verifikacija') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage_own_update" on storage.objects for update to authenticated
  using (bucket_id in ('oglasi', 'avatari') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage_own_delete" on storage.objects for delete to authenticated
  using (
    (bucket_id in ('oglasi', 'avatari', 'verifikacija') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id = 'verifikacija' and public.is_admin())
  );
create policy "storage_verification_read" on storage.objects for select to authenticated
  using (bucket_id = 'verifikacija' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
