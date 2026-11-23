-- Pripazi.ba – seed podaci (GENERISANO iz src/lib/data/*.ts, ne mijenjati ručno)
-- Primjer korisnici nemaju lozinku i ne mogu se prijaviti. Sva imena su izmišljena.
-- Svi primjer redovi imaju is_example = true (brisanje: delete ... where is_example).

insert into public.cities (slug, name, locative, sort_order) values
  ('sarajevo', 'Sarajevo', 'u Sarajevu', 1),
  ('banja-luka', 'Banja Luka', 'u Banjoj Luci', 2),
  ('tuzla', 'Tuzla', 'u Tuzli', 3),
  ('zenica', 'Zenica', 'u Zenici', 4),
  ('mostar', 'Mostar', 'u Mostaru', 5),
  ('bihac', 'Bihać', 'u Bihaću', 6),
  ('cazin', 'Cazin', 'u Cazinu', 7),
  ('velika-kladusa', 'Velika Kladuša', 'u Velikoj Kladuši', 8),
  ('bosanska-krupa', 'Bosanska Krupa', 'u Bosanskoj Krupi', 9),
  ('sanski-most', 'Sanski Most', 'u Sanskom Mostu', 10),
  ('prijedor', 'Prijedor', 'u Prijedoru', 11),
  ('brcko', 'Brčko', 'u Brčkom', 12),
  ('bijeljina', 'Bijeljina', 'u Bijeljini', 13),
  ('doboj', 'Doboj', 'u Doboju', 14),
  ('travnik', 'Travnik', 'u Travniku', 15),
  ('bugojno', 'Bugojno', 'u Bugojnu', 16),
  ('visoko', 'Visoko', 'u Visokom', 17),
  ('kakanj', 'Kakanj', 'u Kaknju', 18),
  ('zavidovici', 'Zavidovići', 'u Zavidovićima', 19),
  ('tesanj', 'Tešanj', 'u Tešnju', 20),
  ('maglaj', 'Maglaj', 'u Maglaju', 21),
  ('gracanica', 'Gračanica', 'u Gračanici', 22),
  ('gradacac', 'Gradačac', 'u Gradačcu', 23),
  ('lukavac', 'Lukavac', 'u Lukavcu', 24),
  ('zivinice', 'Živinice', 'u Živinicama', 25),
  ('srebrenik', 'Srebrenik', 'u Srebreniku', 26),
  ('gorazde', 'Goražde', 'u Goraždu', 27),
  ('konjic', 'Konjic', 'u Konjicu', 28),
  ('livno', 'Livno', 'u Livnu', 29),
  ('siroki-brijeg', 'Široki Brijeg', 'u Širokom Brijegu', 30),
  ('trebinje', 'Trebinje', 'u Trebinju', 31)
on conflict (slug) do nothing;

insert into public.categories (id, slug, name, description, icon, sort_order) values
  (1, 'cuvanje-kuce', 'Čuvanje kuće', 'Obilazak, košenje trave, provjera krova i vode, čišćenje pred dolazak.', 'home', 1),
  (2, 'briga-o-roditeljima', 'Briga o roditeljima', 'Društvo, kupovina, pratnja do doktora, pomoć u kući.', 'heart-handshake', 2),
  (3, 'ljubimci', 'Ljubimci', 'Šetanje psa, čuvanje i hranjenje dok si odsutan.', 'paw-print', 3),
  (4, 'ostalo', 'Ostalo', 'Majstori, automehaničar, pranje auta, prevoz s aerodroma.', 'wrench', 4)
on conflict (slug) do nothing;
select setval('public.categories_id_seq', (select max(id) from public.categories));

-- ---------- Primjer korisnici (trigger handle_new_user pravi profile) ----------
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer1@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Amra H.'), '', '', '', '', '2026-03-02T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer2@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Edin M.'), '', '', '', '', '2025-11-15T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer3@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Selma K.'), '', '', '', '', '2026-07-20T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer4@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Dženan B.'), '', '', '', '', '2026-05-11T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer5@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Mirela S.'), '', '', '', '', '2025-09-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000006', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer6@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Haris D.'), '', '', '', '', '2026-01-10T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer7@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Alma R.'), '', '', '', '', '2026-10-30T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000008', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer8@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Nermin T.'), '', '', '', '', '2026-08-14T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000009', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer9@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Lejla P.'), '', '', '', '', '2026-11-02T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000010', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer10@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Adnan K.'), '', '', '', '', '2026-09-21T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer11@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Emina S.'), '', '', '', '', '2026-10-05T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer12@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Senad K.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000013', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer13@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Lejla M.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000014', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer14@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Mirza H.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000015', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer15@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Sanela B.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000016', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer16@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Dino S.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000017', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer17@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Kenan A.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000018', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer18@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Amela Đ.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000019', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer19@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Haris V.'), '', '', '', '', '2026-05-01T10:00:00Z', now()),
  ('00000000-0000-4000-8000-000000000020', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer20@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', 'Tarik M.'), '', '', '', '', '2026-05-01T10:00:00Z', now())
on conflict (id) do nothing;

update public.profiles set full_name = 'Amra H.', avatar_url = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&h=160&q=75', role = 'nudim', city = 'cazin', country = 'BA', bio = 'Živim u Cazinu, imam auto i vremena. Već tri godine obilazim kuće komšija koji rade u Njemačkoj: provjerim vodu i struju, pokosim, pošaljem slike nakon svakog obilaska.', languages = array['bosanski', 'njemački']::text[], phone_verified = true, id_verified = true, created_at = '2026-03-02T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000001';
update public.profiles set full_name = 'Edin M.', avatar_url = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=75', role = 'nudim', city = 'bihac', country = 'BA', bio = 'Majstor za sitne popravke, košenje i održavanje dvorišta. Radim po Bihaću i okolini.', languages = array['bosanski', 'engleski']::text[], phone_verified = true, id_verified = true, created_at = '2025-11-15T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000002';
update public.profiles set full_name = 'Selma K.', avatar_url = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&h=160&q=75', role = 'nudim', city = 'sarajevo', country = 'BA', bio = 'Studentica medicine, strpljiva i pouzdana. Pravim društvo starijima, idem s njima u kupovinu i na preglede.', languages = array['bosanski', 'engleski', 'njemački']::text[], phone_verified = false, id_verified = true, created_at = '2026-07-20T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000003';
update public.profiles set full_name = 'Dženan B.', avatar_url = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=75', role = 'nudim', city = 'tuzla', country = 'BA', bio = 'Volim životinje, imam dva psa. Šetam, čuvam i hranim ljubimce u Tuzli.', languages = array['bosanski']::text[], phone_verified = true, id_verified = true, created_at = '2026-05-11T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000004';
update public.profiles set full_name = 'Mirela S.', avatar_url = 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=160&h=160&q=75', role = 'oboje', city = 'mostar', country = 'BA', bio = 'Medicinska sestra u penziji. Obilazim starije, pomažem oko kupovine i lijekova, pravim kafu i društvo.', languages = array['bosanski', 'njemački']::text[], phone_verified = true, id_verified = true, created_at = '2025-09-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000005';
update public.profiles set full_name = 'Haris D.', avatar_url = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=75', role = 'nudim', city = 'velika-kladusa', country = 'BA', bio = 'Prevoz s aerodroma Zagreb i Sarajevo, pranje auta i obilazak kuća u Velikoj Kladuši.', languages = array['bosanski', 'njemački', 'engleski']::text[], phone_verified = true, id_verified = true, created_at = '2026-01-10T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000006';
update public.profiles set full_name = 'Alma R.', avatar_url = null, role = 'trazim', city = null, country = 'DE', bio = '', languages = array['bosanski', 'njemački']::text[], phone_verified = false, id_verified = false, created_at = '2026-10-30T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000007';
update public.profiles set full_name = 'Nermin T.', avatar_url = null, role = 'trazim', city = null, country = 'AT', bio = '', languages = array['bosanski', 'njemački']::text[], phone_verified = false, id_verified = true, created_at = '2026-08-14T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000008';
update public.profiles set full_name = 'Lejla P.', avatar_url = null, role = 'trazim', city = null, country = 'US', bio = '', languages = array['bosanski', 'engleski']::text[], phone_verified = false, id_verified = false, created_at = '2026-11-02T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000009';
update public.profiles set full_name = 'Adnan K.', avatar_url = null, role = 'trazim', city = null, country = 'DE', bio = '', languages = array['bosanski', 'njemački']::text[], phone_verified = false, id_verified = false, created_at = '2026-09-21T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000010';
update public.profiles set full_name = 'Emina S.', avatar_url = null, role = 'trazim', city = null, country = 'CH', bio = '', languages = array['bosanski', 'njemački']::text[], phone_verified = false, id_verified = false, created_at = '2026-10-05T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000011';
update public.profiles set full_name = 'Senad K.', avatar_url = null, role = 'trazim', city = null, country = 'AT', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000012';
update public.profiles set full_name = 'Lejla M.', avatar_url = null, role = 'trazim', city = null, country = 'SE', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000013';
update public.profiles set full_name = 'Mirza H.', avatar_url = null, role = 'trazim', city = null, country = 'CH', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000014';
update public.profiles set full_name = 'Sanela B.', avatar_url = null, role = 'trazim', city = null, country = 'US', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000015';
update public.profiles set full_name = 'Dino S.', avatar_url = null, role = 'trazim', city = null, country = 'DE', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000016';
update public.profiles set full_name = 'Kenan A.', avatar_url = null, role = 'trazim', city = null, country = 'NL', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000017';
update public.profiles set full_name = 'Amela Đ.', avatar_url = null, role = 'trazim', city = null, country = 'DE', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000018';
update public.profiles set full_name = 'Haris V.', avatar_url = null, role = 'trazim', city = null, country = 'AT', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000019';
update public.profiles set full_name = 'Tarik M.', avatar_url = null, role = 'trazim', city = null, country = 'DE', bio = '', languages = array['bosanski']::text[], phone_verified = false, id_verified = false, created_at = '2026-05-01T10:00:00Z', is_example = true where id = '00000000-0000-4000-8000-000000000020';

-- ---------- Primjer oglasi ----------
insert into public.listings (id, slug, user_id, type, category_id, title, description, city, frequency, price_min, price_max, currency, images, status, created_at, is_example) values
  (101, 'cuvanje-kuce-cazin-101', '00000000-0000-4000-8000-000000000001', 'nudim', (select id from public.categories where slug = 'cuvanje-kuce'), 'Obilazak i održavanje kuće dok ste u inostranstvu', 'Jednom sedmično obiđem kuću, provjerim vodu, struju i krov, provjetrim i pošaljem slike. Po dogovoru košenje i čišćenje pred vaš dolazak.', 'cazin', 'sedmicno', 50, 80, 'KM', array['https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-18T09:00:00Z', true),
  (102, 'cuvanje-kuce-bihac-102', '00000000-0000-4000-8000-000000000002', 'nudim', (select id from public.categories where slug = 'cuvanje-kuce'), 'Košenje trave i uređenje dvorišta', 'Košenje, orezivanje živice, čišćenje lišća. Imam svoju opremu. Bihać i okolina do 20 km.', 'bihac', 'po_dogovoru', 30, null, 'KM', array['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-12T09:00:00Z', true),
  (103, 'briga-o-roditeljima-sarajevo-103', '00000000-0000-4000-8000-000000000003', 'nudim', (select id from public.categories where slug = 'briga-o-roditeljima'), 'Društvo i pomoć starijim osobama', 'Posjete, šetnja, kupovina, pratnja do doktora i na preglede. Javim vam se nakon svake posjete.', 'sarajevo', 'sedmicno', 15, 20, 'EUR', array['https://images.unsplash.com/photo-1559234938-b60fff04894d?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-15T09:00:00Z', true),
  (104, 'ljubimci-tuzla-104', '00000000-0000-4000-8000-000000000004', 'nudim', (select id from public.categories where slug = 'ljubimci'), 'Šetanje i čuvanje pasa u Tuzli', 'Dvije šetnje dnevno, hranjenje i društvo. Mogu čuvati psa i kod sebe, imam dvorište.', 'tuzla', 'po_dogovoru', 10, null, 'KM', array['https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-10T09:00:00Z', true),
  (105, 'briga-o-roditeljima-mostar-105', '00000000-0000-4000-8000-000000000005', 'nudim', (select id from public.categories where slug = 'briga-o-roditeljima'), 'Obilazak roditelja, kupovina i lijekovi', 'Medicinska sestra u penziji. Obilazim starije, donosim namirnice i lijekove, pazim da sve bude u redu. Nije medicinska njega.', 'mostar', 'sedmicno', 25, 40, 'KM', array['https://images.unsplash.com/photo-1556484687-30636164638b?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-05T09:00:00Z', true),
  (106, 'ostalo-velika-kladusa-106', '00000000-0000-4000-8000-000000000006', 'nudim', (select id from public.categories where slug = 'ostalo'), 'Prevoz s aerodroma Zagreb i Sarajevo', 'Dočekam vas na aerodromu i odvezem do kuće. Čisto i udobno auto, mjesta za kofere.', 'velika-kladusa', 'po_dogovoru', 60, null, 'EUR', array['https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=75']::text[], 'aktivan', '2026-11-01T09:00:00Z', true),
  (201, 'cuvanje-kuce-cazin-201', '00000000-0000-4000-8000-000000000007', 'trazim', (select id from public.categories where slug = 'cuvanje-kuce'), 'Tražim nekoga da obilazi kuću preko zime', 'Kuća u Cazinu je prazna od novembra do aprila. Trebam nekoga da jednom sedmično provjeri grijanje, vodu i krov, i da očisti snijeg ispred ulaza.', 'cazin', 'sedmicno', 100, 150, 'EUR', array[]::text[], 'aktivan', '2026-11-20T08:00:00Z', true),
  (202, 'briga-o-roditeljima-tuzla-202', '00000000-0000-4000-8000-000000000008', 'trazim', (select id from public.categories where slug = 'briga-o-roditeljima'), 'Društvo i kupovina za mamu (78)', 'Mama živi sama u Tuzli. Tražim pouzdanu osobu da je posjeti dva puta sedmično, popije kafu s njom i donese namirnice.', 'tuzla', 'sedmicno', 200, 250, 'KM', array[]::text[], 'aktivan', '2026-11-19T08:00:00Z', true),
  (203, 'ljubimci-sarajevo-203', '00000000-0000-4000-8000-000000000009', 'trazim', (select id from public.categories where slug = 'ljubimci'), 'Hranjenje mačke dok je tata u bolnici', 'Tata je na liječenju desetak dana. Treba neko da svaki dan nahrani mačku i očisti posip. Stan je na Grbavici.', 'sarajevo', 'jednom', null, null, 'KM', array[]::text[], 'aktivan', '2026-11-17T08:00:00Z', true),
  (204, 'ostalo-bihac-204', '00000000-0000-4000-8000-000000000010', 'trazim', (select id from public.categories where slug = 'ostalo'), 'Prevoz s aerodroma Zagreb za Bihać, 20. decembar', 'Dolazimo četvero s dva kofera. Let slijeće u 14:30. Tražim pouzdan prevoz do Bihaća.', 'bihac', 'jednom', 80, 100, 'EUR', array[]::text[], 'aktivan', '2026-11-14T08:00:00Z', true),
  (205, 'cuvanje-kuce-velika-kladusa-205', '00000000-0000-4000-8000-000000000011', 'trazim', (select id from public.categories where slug = 'cuvanje-kuce'), 'Čišćenje kuće pred dolazak za praznike', 'Dolazimo 22. decembra. Treba generalno čišćenje kuće (dva sprata), presvlačenje posteljine i paljenje grijanja dan ranije.', 'velika-kladusa', 'jednom', 120, null, 'KM', array[]::text[], 'aktivan', '2026-11-11T08:00:00Z', true)
on conflict (id) do nothing;
update public.listings set is_example = true where id in (101, 102, 103, 104, 105, 106, 201, 202, 203, 204, 205);
select setval('public.listings_id_seq', greatest((select max(id) from public.listings), 1000));

-- ---------- Primjer razgovori s potvrđenim dogovorom i recenzije (PLAN.md 7.2) ----------
insert into public.conversations (id, listing_id, user_a, user_b, a_confirmed_deal, b_confirmed_deal, deal_confirmed_at, created_at) values
  (9001, 101, '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000001', true, true, '2026-10-25T10:00:00.000Z', '2026-10-18T10:00:00.000Z'),
  (9002, 101, '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000001', true, true, '2026-09-11T10:00:00.000Z', '2026-09-04T10:00:00.000Z'),
  (9003, 101, '00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000001', true, true, '2026-06-29T10:00:00.000Z', '2026-06-22T10:00:00.000Z'),
  (9004, 102, '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000002', true, true, '2026-10-07T10:00:00.000Z', '2026-09-30T10:00:00.000Z'),
  (9005, 102, '00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-000000000002', true, true, '2026-08-19T10:00:00.000Z', '2026-08-12T10:00:00.000Z'),
  (9006, 102, '00000000-0000-4000-8000-000000000015', '00000000-0000-4000-8000-000000000002', true, true, '2026-06-27T10:00:00.000Z', '2026-06-20T10:00:00.000Z'),
  (9007, 103, '00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000003', true, true, '2026-11-05T10:00:00.000Z', '2026-10-29T10:00:00.000Z'),
  (9008, 103, '00000000-0000-4000-8000-000000000016', '00000000-0000-4000-8000-000000000003', true, true, '2026-09-16T10:00:00.000Z', '2026-09-09T10:00:00.000Z'),
  (9009, 104, '00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000004', true, true, '2026-09-30T10:00:00.000Z', '2026-09-23T10:00:00.000Z'),
  (9010, 104, '00000000-0000-4000-8000-000000000017', '00000000-0000-4000-8000-000000000004', true, true, '2026-08-08T10:00:00.000Z', '2026-08-01T10:00:00.000Z'),
  (9011, 105, '00000000-0000-4000-8000-000000000018', '00000000-0000-4000-8000-000000000005', true, true, '2026-10-18T10:00:00.000Z', '2026-10-11T10:00:00.000Z'),
  (9012, 105, '00000000-0000-4000-8000-000000000019', '00000000-0000-4000-8000-000000000005', true, true, '2026-07-12T10:00:00.000Z', '2026-07-05T10:00:00.000Z'),
  (9013, 106, '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000006', true, true, '2026-09-28T10:00:00.000Z', '2026-09-21T10:00:00.000Z'),
  (9014, 106, '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000006', true, true, '2026-08-02T10:00:00.000Z', '2026-07-26T10:00:00.000Z'),
  (9015, 202, '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000008', true, true, '2026-11-06T10:00:00.000Z', '2026-10-30T10:00:00.000Z')
on conflict (id) do nothing;
select setval('public.conversations_id_seq', greatest((select max(id) from public.conversations), 10000));

insert into public.reviews (id, conversation_id, reviewer_id, reviewee_id, rating, text, reply_text, replied_at, created_at) values
  (1, 9001, '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000001', 5, 'Amra je cijelu zimu obilazila našu kuću i poslije svakog obilaska poslala slike. Kad je pukla cijev, odmah je zvala majstora. Mirni smo.', 'Hvala Alma, bilo mi je drago. Vidimo se na proljeće!', '2026-10-28T10:00:00Z', '2026-10-28T10:00:00Z'),
  (2, 9002, '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000001', 5, 'Pokosila travu i očistila kuću pred naš dolazak. Sve je bilo spremno, čak je i grijanje upalila dan ranije.', null, null, '2026-09-14T10:00:00Z'),
  (3, 9003, '00000000-0000-4000-8000-000000000013', '00000000-0000-4000-8000-000000000001', 4, 'Pouzdana i ljubazna. Jednom je obilazak kasnio dan, ali se javila unaprijed.', null, null, '2026-07-02T10:00:00Z'),
  (4, 9004, '00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000002', 5, 'Dvorište izgleda bolje nego kad smo mi tu. Brzo, čisto i po dogovorenoj cijeni.', null, null, '2026-10-10T10:00:00Z'),
  (5, 9005, '00000000-0000-4000-8000-000000000014', '00000000-0000-4000-8000-000000000002', 5, 'Popravio oluke i zamijenio bravu na kapiji. Poslao slike prije i poslije.', 'Hvala Mirza, javite se opet.', '2026-08-22T10:00:00Z', '2026-08-22T10:00:00Z'),
  (6, 9006, '00000000-0000-4000-8000-000000000015', '00000000-0000-4000-8000-000000000002', 4, 'Dobar posao, samo je trebalo malo čekati na termin u sezoni.', null, null, '2026-06-30T10:00:00Z'),
  (7, 9007, '00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000003', 5, 'Selma vodi mamu na preglede i javi mi se nakon svakog. Mama je jedva čeka da dođe na kafu.', null, null, '2026-11-08T10:00:00Z'),
  (8, 9008, '00000000-0000-4000-8000-000000000016', '00000000-0000-4000-8000-000000000003', 5, 'Strpljiva, tačna i jako draga osoba. Toplo preporučujem.', 'Hvala puno, vaš tata je divan čovjek.', '2026-09-19T10:00:00Z', '2026-09-19T10:00:00Z'),
  (9, 9009, '00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000004', 5, 'Naš pas ga obožava. Svaki dan poruka i slika iz šetnje.', null, null, '2026-10-03T10:00:00Z'),
  (10, 9010, '00000000-0000-4000-8000-000000000017', '00000000-0000-4000-8000-000000000004', 4, 'Sve u redu, pas je bio zadovoljan. Jednom smo se malo razminuli oko termina.', 'Izvinjavam se zbog toga, sad koristim kalendar.', '2026-08-11T10:00:00Z', '2026-08-11T10:00:00Z'),
  (11, 9011, '00000000-0000-4000-8000-000000000018', '00000000-0000-4000-8000-000000000005', 5, 'Mirela obilazi moju mamu dvaput sedmično. Kao da je neko iz porodice.', null, null, '2026-10-21T10:00:00Z'),
  (12, 9012, '00000000-0000-4000-8000-000000000019', '00000000-0000-4000-8000-000000000005', 4, 'Pouzdana, uvijek donese lijekove na vrijeme.', null, null, '2026-07-15T10:00:00Z'),
  (13, 9013, '00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000006', 5, 'Dočekao nas u Zagrebu u ponoć, pomogao s koferima. Auto čisto, vožnja mirna.', null, null, '2026-10-01T10:00:00Z'),
  (14, 9014, '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000006', 5, 'Tačan i ljubazan, cijena kako smo se dogovorili.', null, null, '2026-08-05T10:00:00Z'),
  (15, 9015, '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000008', 5, 'Korektan dogovor, uvijek dostupan za pitanja i plaća na vrijeme.', null, null, '2026-11-09T10:00:00Z')
on conflict (id) do nothing;
select setval('public.reviews_id_seq', greatest((select max(id) from public.reviews), 1000));
