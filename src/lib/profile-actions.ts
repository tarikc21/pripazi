"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { t } from "@/i18n";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/supabase/env";
import { cities } from "@/lib/data/cities";
import { DATA_TAG } from "@/lib/data/tags";
import { abroadCountries } from "@/lib/format";
import { validateProfile, type ProfileField, type ProfileInput } from "@/lib/profile-rules";

export interface ProfileSaveResult {
  error?: string;
  fieldErrors?: Partial<Record<ProfileField, string>>;
}

const E = t.profileEdit.errors;
const ctx = { cities: cities.map((c) => c.slug), countries: abroadCountries };
const avatarPrefix = (userId: string) => `${SUPABASE_URL}/storage/v1/object/public/avatari/${userId}/`;

/**
 * Snimi vlastiti profil. RLS dozvoljava izmjenu samo vlastitog reda i samo ovih kolona.
 * `next`: kuda nakon snimanja (npr. nakon prve Google prijave), inače „Moj račun” s potvrdom.
 */
export async function saveProfileAction(raw: ProfileInput, next?: string): Promise<ProfileSaveResult> {
  const user = await getCurrentUser();
  if (!user) return { error: E.notLoggedIn };

  const input: ProfileInput = {
    fullName: String(raw.fullName ?? "").trim(),
    avatarUrl: raw.avatarUrl ? String(raw.avatarUrl) : null,
    bio: String(raw.bio ?? "").trim(),
    languages: Array.isArray(raw.languages) ? [...new Set(raw.languages.map(String))] : [],
    role: raw.role,
    lives: raw.lives === "abroad" ? "abroad" : "bih",
    city: String(raw.city ?? ""),
    country: String(raw.country ?? ""),
    phone: String(raw.phone ?? "").trim(),
  };

  const fieldErrors = validateProfile(input, ctx);
  // Slika smije biti samo iz korisnikovog foldera u bucketu „avatari", ili ostati kakva je bila
  if (input.avatarUrl && input.avatarUrl !== user.avatarUrl && !input.avatarUrl.startsWith(avatarPrefix(user.id))) {
    fieldErrors.avatarUrl = E.photo;
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName,
      avatar_url: input.avatarUrl,
      bio: input.bio,
      languages: input.languages,
      role: input.role,
      city: input.lives === "bih" ? input.city : null,
      country: input.lives === "bih" ? "BA" : input.country,
      phone: input.phone || null,
    })
    .eq("id", user.id);
  if (error) return { error: E.generic };

  // Stara slika iz našeg bucketa više ne treba
  if (user.avatarUrl && user.avatarUrl !== input.avatarUrl && user.avatarUrl.startsWith(avatarPrefix(user.id))) {
    const path = user.avatarUrl.slice(`${SUPABASE_URL}/storage/v1/object/public/avatari/`.length);
    await supabase.storage.from("avatari").remove([path]);
  }

  updateTag(DATA_TAG);
  refresh();
  const target = safeNext(next);
  redirect(target === "/racun" ? "/racun?poruka=profil" : target);
}
