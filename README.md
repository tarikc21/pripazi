# Pripazi.ba

Oglasnik koji spaja ljude kojima treba pomoć (čuvanje kuće, briga o roditeljima, ljubimci…) s provjerenim ljudima u BiH. Plan projekta je u `PLAN.md` (van repozitorija).

## Pokretanje

```bash
npm install
npm run dev        # http://localhost:3000 (ili dvoklik na pokreni.cmd)
npm run build
npm run lint
```

## Struktura

- `src/app/globals.css` – dizajn sistem: sve boje kao CSS varijable (komponente nikad ne koriste hex)
- `src/i18n/` – svi tekstovi (bosanski), spremno za `de`/`en`
- `src/lib/data/` – data sloj; trenutno primjer podaci, kasnije Supabase upiti iza istih funkcija
- `src/components/` – `ui/` (dugmad, bedževi…), `layout/`, `home/`, `listings/`
- `supabase/migrations/` – šema i Row Level Security
- `supabase/seed.sql` – generiše se iz `src/lib/data` komandom `npm run seed:generate`

## Supabase

1. Napravi projekat na supabase.com
2. Kopiraj `.env.example` u `.env.local` i upiši Project URL i publishable (anon) ključ
3. Pokreni migracije iz `supabase/migrations/` (SQL editor ili `supabase db push`), pa `supabase/seed.sql`
