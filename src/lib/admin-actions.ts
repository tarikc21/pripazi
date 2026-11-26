"use server";

import { refresh, updateTag } from "next/cache";
import { t } from "@/i18n";
import { isAdmin } from "@/lib/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { DATA_TAG } from "@/lib/data/tags";

const E = t.admin.verification.errors;

/**
 * Odobri ili odbij zahtjev za verifikaciju. Redoslijed je bitan:
 * 1) slike se brišu iz storage-a (ako ne uspije, ništa se ne mijenja),
 * 2) funkcija u bazi odjednom upiše status, napomenu i bedž na profilu.
 */
export async function reviewVerificationAction(requestId: number, approve: boolean, note: string): Promise<{ error?: string }> {
  if (!(await isAdmin())) return { error: E.generic };
  const text = String(note ?? "").trim().slice(0, 500);
  if (!approve && !text) return { error: E.noteRequired };

  const supabase = await createServerSupabase();
  const { data: req } = await supabase
    .from("verification_requests")
    .select("status, id_image_path, selfie_path")
    .eq("id", requestId)
    .maybeSingle();
  if (!req || req.status !== "na_cekanju") return { error: E.generic };

  const paths = [req.id_image_path, req.selfie_path].filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from("verifikacija").remove(paths);
    if (storageError) return { error: E.storage };
  }

  const { error } = await supabase.rpc("admin_review_verification", {
    p_request_id: requestId,
    p_approve: approve,
    p_note: text,
  });
  if (error) return { error: E.generic };

  // Bedž „Provjeren” i Trust Score na javnim stranicama
  updateTag(DATA_TAG);
  refresh();
  return {};
}

/** Kontakt poruka riješena (ili vraćena u neriješene). */
export async function setContactHandledAction(id: number, handled: boolean): Promise<{ error?: string }> {
  if (!(await isAdmin())) return { error: E.generic };
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("contact_messages")
    .update({ handled_at: handled ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { error: E.generic };
  refresh();
  return {};
}
