import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  city: string | null;
  country: string;
}

/**
 * Trenutno prijavljeni korisnik ili null (Data Access Layer).
 * Čita kolačiće, pa se poziva samo unutar <Suspense> ili u Server Actions.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, role, city, country, is_blocked")
    .eq("id", claims.sub)
    .maybeSingle();
  if (!profile || profile.is_blocked) return null;

  return {
    id: profile.id,
    email: typeof claims.email === "string" ? claims.email : "",
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    role: profile.role as UserRole,
    city: profile.city,
    country: profile.country,
  };
}

/** Siguran „next" parametar: samo putanje na ovoj stranici (zaštita od otvorenog preusmjeravanja). */
export function safeNext(next: unknown, fallback = "/racun"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
