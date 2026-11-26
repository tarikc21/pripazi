-- Pripazi.ba – poruke s kontakt forme (stranica /kontakt)
-- Poslati može svako, i neprijavljen. Čita ih samo admin (i vlasnik projekta u Supabase dashboardu:
-- Table Editor → contact_messages).

create type public.contact_topic as enum ('pitanje', 'racun', 'prijava', 'privatnost', 'saradnja', 'ostalo');

create table public.contact_messages (
  id bigserial primary key,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  topic public.contact_topic not null,
  message text not null check (char_length(message) between 10 and 4000),
  -- Stranica na koju se prijava odnosi, npr. /oglas/abc
  page_path text check (page_path is null or (char_length(page_path) <= 300 and page_path ~ '^/[A-Za-z0-9/_-]*$')),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);

create index contact_messages_created_idx on public.contact_messages (created_at desc);
create index contact_messages_email_idx on public.contact_messages (lower(email), created_at desc);

alter table public.contact_messages enable row level security;

-- Slanje: svi, samo ova polja; user_id smije biti samo vlastiti (neprijavljeni šalju bez njega)
grant insert (user_id, name, email, topic, message, page_path) on public.contact_messages to anon, authenticated;
grant usage on sequence public.contact_messages_id_seq to anon, authenticated;
create policy "contact_insert" on public.contact_messages for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- Čitanje i označavanje riješenih: samo admin
grant select on public.contact_messages to authenticated;
grant update (handled_at) on public.contact_messages to authenticated;
create policy "contact_admin_read" on public.contact_messages for select to authenticated
  using (private.is_admin());
create policy "contact_admin_update" on public.contact_messages for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Zaštita od spama: najviše 3 poruke s istog emaila na sat i 30 ukupno u 10 minuta
create or replace function public.rate_limit_contact()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.contact_messages
      where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.contact_messages
      where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'Previše poruka. Pokušaj ponovo kasnije.';
  end if;
  return new;
end $$;

revoke execute on function public.rate_limit_contact() from public, anon, authenticated;

create trigger contact_messages_rate_limit before insert on public.contact_messages
for each row execute function public.rate_limit_contact();
