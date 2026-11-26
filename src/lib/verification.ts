import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";

/** Verifikacija identiteta prijavljenog korisnika (PLAN.md 7.1). Ne kešira se. */

export type VerificationStatus = "na_cekanju" | "odobreno" | "odbijeno";

export interface MyVerification {
  idVerified: boolean;
  latest: { status: VerificationStatus; createdAt: string; note: string | null } | null;
}

export async function getMyVerification(userId: string): Promise<MyVerification> {
  const supabase = await createServerSupabase();
  const [{ data: profile }, { data: latest }] = await Promise.all([
    supabase.from("profiles").select("id_verified").eq("id", userId).maybeSingle(),
    supabase
      .from("verification_requests")
      .select("status, created_at, admin_note")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  return {
    idVerified: Boolean(profile?.id_verified),
    latest: latest ? { status: latest.status, createdAt: latest.created_at, note: latest.admin_note } : null,
  };
}
