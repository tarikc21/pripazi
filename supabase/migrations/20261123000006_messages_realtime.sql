-- Pripazi.ba – poruke u realnom vremenu (PLAN.md 5.9)

-- Nove poruke stižu preko Supabase Realtime; RLS i dalje važi (vide ih samo učesnici)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- Brže liste razgovora i brojanje nepročitanih
create index if not exists conversations_user_a_idx on public.conversations (user_a);
create index if not exists conversations_user_b_idx on public.conversations (user_b);
create index if not exists messages_unread_idx on public.messages (conversation_id) where read_at is null;

-- Datum zadnje poruke na razgovoru (za sortiranje liste bez dodatnih upita)
alter table public.conversations add column if not exists last_message_at timestamptz;

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;

revoke execute on function public.touch_conversation() from public, anon, authenticated;

drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation after insert on public.messages
for each row execute function public.touch_conversation();

update public.conversations c
set last_message_at = coalesce((select max(m.created_at) from public.messages m where m.conversation_id = c.id), c.created_at)
where last_message_at is null;
