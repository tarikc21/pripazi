# Emailovi za račun (Supabase Auth)

Šabloni na bosanskom za emailove koje šalje Supabase. Ne primjenjuju se sami:
kopiraju se u **Supabase → Authentication → Emails → Templates**.

| Šablon u Supabase-u | Naslov (Subject) | Datoteka |
|---|---|---|
| Confirm signup | `Potvrdi email za Pripazi` | `potvrda-emaila.html` |
| Reset password | `Nova lozinka za Pripazi` | `nova-lozinka.html` |

Za svaki šablon: upiši naslov, u polje **Message body** zalijepi cijeli sadržaj datoteke i klikni **Save**.

## Zašto ovakav link

Link vodi direktno na `/auth/callback` naše stranice s `token_hash` (umjesto Supabase-ovog
`{{ .ConfirmationURL }}`), pa radi i kad se email otvori na drugom uređaju, npr. registracija
na laptopu, a potvrda na mobitelu.

`{{ .RedirectTo }}` je adresa koju šalje aplikacija (`/auth/callback?next=...` ili
`/auth/callback?vrsta=lozinka`). Supabase je prihvata samo ako je na listi
**Authentication → URL Configuration → Redirect URLs**. Bez toga link iz emaila ne radi.
