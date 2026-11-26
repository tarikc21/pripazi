"use server";

import { refresh } from "next/cache";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Zahtjev za bedž „Provjeren”. Slike su već u privatnom bucketu „verifikacija”
 * (browser ih šalje direktno, u folder korisnika); ovdje se samo zapisuje zahtjev.
 * Baza dodatno provjerava folder, jedan zahtjev na čekanju i blokirane korisnike.
 */
export async function submitVerificationAction(idPath: string, selfiePath: string): Promise<{ error?: string }> {
  const E = t.verification.errors;
  const user = await getCurrentUser();
  if (!user) return { error: E.generic };

  const own = new RegExp(`^${user.id}/[A-Za-z0-9-]+\\.webp$`);
  if (!own.test(String(idPath)) || !own.test(String(selfiePath)) || idPath === selfiePath) return { error: E.generic };

  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("verification_requests")
    .insert({ user_id: user.id, id_image_path: idPath, selfie_path: selfiePath });
  if (error) return { error: error.code === "23505" ? E.pending : E.generic };

  refresh();
  return {};
}
