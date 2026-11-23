import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/**
 * Klijent BEZ kolačića, za javne podatke (oglasi, profili, gradovi).
 * Ne zavisi od korisnika, pa se rezultati mogu keširati ('use cache') i ići u statički dio stranice.
 * RLS i dalje važi: vidi samo ono što vidi anonimni posjetilac.
 */
export const publicDb = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
