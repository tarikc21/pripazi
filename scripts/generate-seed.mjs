// Generiše supabase/seed.sql iz src/lib/data/*.ts (pokrenuti: npm run seed:generate)
// Seed je idempotentan: može se pokrenuti više puta bez dupliranja (on conflict do nothing).
import ts from "typescript";
import fs from "node:fs";

const load = (f) => {
  const m = { exports: {} };
  const js = ts.transpileModule(fs.readFileSync(f, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  new Function("module", "exports", "require", js)(m, m.exports, () => ({}));
  return m.exports;
};

const { categories } = load("src/lib/data/categories.ts");
const { cities } = load("src/lib/data/cities.ts");
const { profiles: baseProfiles, listings, reviews } = load("src/lib/data/mock.ts");

const q = (v) =>
  v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(", ")}]::text[]`;
const uuid = (i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const slugify = (s) =>
  s.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Recenzenti koji nisu već među profilima dobijaju svoj primjer profil
const profiles = [...baseProfiles];
for (const r of reviews) {
  if (!profiles.some((p) => p.fullName === r.reviewerName)) {
    profiles.push({
      id: `r-${slugify(r.reviewerName)}`,
      fullName: r.reviewerName,
      avatarUrl: null,
      role: "trazim",
      city: null,
      country: r.reviewerCountry,
      bio: "",
      languages: ["bosanski"],
      idVerified: false,
      phoneVerified: false,
      createdAt: "2026-05-01T10:00:00Z",
    });
  }
}
const ids = Object.fromEntries(profiles.map((p, i) => [p.id, uuid(i + 1)]));
const byName = (name) => profiles.find((p) => p.fullName === name);

const daysBefore = (iso, d) => new Date(new Date(iso).getTime() - d * 86400000).toISOString();

let out = `-- Pripazi.ba – seed podaci (GENERISANO iz src/lib/data/*.ts, ne mijenjati ručno)
-- Primjer korisnici nemaju lozinku i ne mogu se prijaviti. Sva imena su izmišljena.
-- Svi primjer redovi imaju is_example = true (brisanje: delete ... where is_example).

insert into public.cities (slug, name, locative, sort_order) values
${cities.map((c, i) => `  (${q(c.slug)}, ${q(c.name)}, ${q(c.locative)}, ${i + 1})`).join(",\n")}
on conflict (slug) do nothing;

insert into public.categories (id, slug, name, description, icon, sort_order) values
${categories.map((c) => `  (${c.id}, ${q(c.slug)}, ${q(c.name)}, ${q(c.description)}, ${q(c.icon)}, ${c.sortOrder})`).join(",\n")}
on conflict (slug) do nothing;
select setval('public.categories_id_seq', (select max(id) from public.categories));

-- ---------- Primjer korisnici (trigger handle_new_user pravi profile) ----------
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, confirmation_token, recovery_token, email_change_token_new, email_change, created_at, updated_at) values
${profiles
  .map(
    (p, i) =>
      `  (${q(ids[p.id])}, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'primjer${i + 1}@pripazi.ba', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', ${q(p.fullName)}), '', '', '', '', ${q(p.createdAt)}, now())`,
  )
  .join(",\n")}
on conflict (id) do nothing;

${profiles
  .map(
    (p) =>
      `update public.profiles set full_name = ${q(p.fullName)}, avatar_url = ${q(p.avatarUrl)}, role = ${q(p.role)}, city = ${q(p.city)}, country = ${q(p.country)}, bio = ${q(p.bio)}, languages = ${arr(p.languages)}, phone_verified = ${p.phoneVerified}, id_verified = ${p.idVerified}, created_at = ${q(p.createdAt)}, is_example = true where id = ${q(ids[p.id])};`,
  )
  .join("\n")}

-- ---------- Primjer oglasi ----------
insert into public.listings (id, slug, user_id, type, category_id, title, description, city, frequency, price_min, price_max, currency, images, status, created_at, is_example) values
${listings
  .map(
    (l) =>
      `  (${l.id}, ${q(l.slug)}, ${q(ids[l.userId])}, ${q(l.type)}, (select id from public.categories where slug = ${q(l.categorySlug)}), ${q(l.title)}, ${q(l.description)}, ${q(l.city)}, ${q(l.frequency)}, ${q(l.priceMin)}, ${q(l.priceMax)}, ${q(l.currency)}, ${arr(l.images)}, 'aktivan', ${q(l.createdAt)}, true)`,
  )
  .join(",\n")}
on conflict (id) do nothing;
update public.listings set is_example = true where id in (${listings.map((l) => l.id).join(", ")});
select setval('public.listings_id_seq', greatest((select max(id) from public.listings), 1000));

-- ---------- Primjer razgovori s potvrđenim dogovorom i recenzije (PLAN.md 7.2) ----------
insert into public.conversations (id, listing_id, user_a, user_b, a_confirmed_deal, b_confirmed_deal, deal_confirmed_at, created_at) values
${reviews
  .map((r) => {
    const reviewer = byName(r.reviewerName);
    const listing = listings.find((l) => l.userId === r.revieweeId);
    return `  (${9000 + r.id}, ${listing ? listing.id : "null"}, ${q(ids[reviewer.id])}, ${q(ids[r.revieweeId])}, true, true, ${q(daysBefore(r.createdAt, 3))}, ${q(daysBefore(r.createdAt, 10))})`;
  })
  .join(",\n")}
on conflict (id) do nothing;
select setval('public.conversations_id_seq', greatest((select max(id) from public.conversations), 10000));

insert into public.reviews (id, conversation_id, reviewer_id, reviewee_id, rating, text, reply_text, replied_at, created_at) values
${reviews
  .map((r) => {
    const reviewer = byName(r.reviewerName);
    return `  (${r.id}, ${9000 + r.id}, ${q(ids[reviewer.id])}, ${q(ids[r.revieweeId])}, ${r.rating}, ${q(r.text)}, ${q(r.replyText)}, ${r.replyText ? q(r.createdAt) : "null"}, ${q(r.createdAt)})`;
  })
  .join(",\n")}
on conflict (id) do nothing;
select setval('public.reviews_id_seq', greatest((select max(id) from public.reviews), 1000));
`;
fs.writeFileSync("supabase/seed.sql", out);
console.log("seed.sql:", out.length, "bytes,", listings.length, "listings,", profiles.length, "profiles,", reviews.length, "reviews");
