-- Pripazi.ba – novi profil i pri prijavi preko Googlea (ili drugog OAuth servisa)
--
-- 1) Google šalje puno ime. Na Pripazi se javno prikazuje ime i prvo slovo prezimena
--    („Tarik Ć.”), isto kao što traži registracija emailom. Korisnik ime može promijeniti u profilu.
-- 2) Profilna slika s Googlea se ne preuzima: stranica prikazuje slike samo iz našeg Storage-a,
--    a vlastitu sliku korisnik dodaje u „Uredi profil”.
-- Registracija emailom radi kao i prije (ime, uloga, grad ili država iz forme).

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_name text;
  v_parts text[];
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(new.email, '@', 1)
  );

  if coalesce(new.raw_app_meta_data ->> 'provider', 'email') <> 'email' then
    v_parts := regexp_split_to_array(v_name, '\s+');
    if array_length(v_parts, 1) >= 2 then
      v_name := upper(left(v_parts[1], 1)) || substr(v_parts[1], 2) || ' '
                || upper(left(v_parts[array_length(v_parts, 1)], 1)) || '.';
    end if;
  end if;

  -- Nepoznate vrijednosti iz forme se ignorišu, da registracija nikad ne pukne zbog njih
  insert into public.profiles (id, full_name, role, city, country)
  values (
    new.id,
    left(v_name, 80),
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
