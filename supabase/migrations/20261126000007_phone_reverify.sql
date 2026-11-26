-- Pripazi.ba – promjena broja telefona poništava potvrdu broja
-- (inače bi se mogao potvrditi jedan broj pa zamijeniti drugim uz zadržan bedž)

create or replace function public.reset_phone_verified()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.phone is distinct from old.phone then
    new.phone_verified := false;
  end if;
  return new;
end $$;

revoke execute on function public.reset_phone_verified() from public, anon, authenticated;

drop trigger if exists profiles_reset_phone_verified on public.profiles;
create trigger profiles_reset_phone_verified before update of phone on public.profiles
for each row execute function public.reset_phone_verified();
