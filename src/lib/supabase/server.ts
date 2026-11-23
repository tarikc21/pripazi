import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/**
 * Klijent s kolačićima prijavljenog korisnika (Server Components, Server Actions, Route Handlers).
 * Čita kolačiće, pa se smije koristiti samo unutar <Suspense> ili u akcijama.
 */
export async function createServerSupabase() {
  const cookieStore = await cookies();
  return createServerClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component ne može postavljati kolačiće; sesiju osvježava proxy.ts
        }
      },
    },
  });
}
