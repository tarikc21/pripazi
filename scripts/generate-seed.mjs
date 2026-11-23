// Generiše supabase/seed.sql iz src/lib/data/*.ts (pokrenuti: npm run seed:generate)
import ts from "typescript";
import fs from "node:fs";
const load = (f) => { const m = { exports: {} }; const js = ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; new Function("module", "exports", "require", js)(m, m.exports, () => ({})); return m.exports; };
const { categories } = load("src/lib/data/categories.ts");
const { cities } = load("src/lib/data/cities.ts");
const { profiles, listings } = load("src/lib/data/mock.ts");
const q = (v) => v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(", ")}]::text[]`;
const uuid = (i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const ids = Object.fromEntries(profiles.map((p, i) => [p.id, uuid(i + 1)]));
let out = `-- Pripazi.ba – seed podaci (GENERISANO iz src/lib/data/*.ts, ne mijenjati ručno)
-- Primjer korisnici nemaju lozinku i ne mogu se prijaviti. Sva imena su izmišljena.

insert into public.cities (slug, name, locative, sort_order) values
${cities.map((c, i) => `  (${q(c.slug)}, ${q(c.name)}, ${q(c.locative)}, ${i + 1})`).join(",\n")}
on conflict (slug) do nothing;

insert into public.categories (id, slug, name, description, icon, sort_order) values
${categories.map((c) => `  (${c.id}, ${q(c.slug)}, ${q(c.name)}, ${q(c.description)}, ${q(c.icon)}, ${c.sortOrder})`).join(",\n")}
on conflict (slug) do nothing;
select setval('public.categories_id_seq', (select max(id) from public.categories));

-- ---------- Primjer korisnici (trigger handle_new_user pravi profile) ----------
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at) values
${profiles.map((p, i) => `  (${q(ids[p.id])}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer${i + 1}@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', ${q(p.fullName)}), '', '', '', '', ${q(p.createdAt)}, now())`).join(",\n")}
on conflict (id) do nothing;

${profiles.map((p) => `update public.profiles set full_name = ${q(p.fullName)}, avatar_url = ${q(p.avatarUrl)}, role = ${q(p.role)}, city = ${q(p.city)}, country = ${q(p.country)}, bio = ${q(p.bio)}, languages = ${arr(p.languages)}, phone_verified = ${p.phoneVerified}, id_verified = ${p.idVerified}, created_at = ${q(p.createdAt)} where id = ${q(ids[p.id])};`).join("\n")}

-- ---------- Primjer oglasi ----------
insert into public.listings (id, slug, user_id, type, category_id, title, description, city, frequency, price_min, price_max, currency, images, status, created_at) values
${listings.map((l) => `  (${l.id}, ${q(l.slug)}, ${q(ids[l.userId])}, ${q(l.type)}, (select id from public.categories where slug = ${q(l.categorySlug)}), ${q(l.title)}, ${q(l.description)}, ${q(l.city)}, ${q(l.frequency)}, ${q(l.priceMin)}, ${q(l.priceMax)}, ${q(l.currency)}, ${arr(l.images)}, 'aktivan', ${q(l.createdAt)})`).join(",\n")}
on conflict (id) do nothing;
select setval('public.listings_id_seq', greatest((select max(id) from public.listings), 1000));
`;
fs.writeFileSync("supabase/seed.sql", out);
console.log("seed.sql:", out.length, "bytes,", listings.length, "listings,", profiles.length, "profiles");
