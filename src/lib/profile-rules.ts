import { t } from "@/i18n";
import type { UserRole } from "@/lib/types";

/** Pravila za profil (ista u browseru i na serveru; odgovaraju ograničenjima u bazi). */
export const PROFILE_RULES = {
  nameMin: 2,
  nameMax: 80,
  bioMax: 2000,
  maxLanguages: 8,
  photoMaxMB: 5,
  photoTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

/** Jezici za izbor (čuvaju se malim slovima, kao u postojećim profilima). */
export const LANGUAGES = [
  "bosanski",
  "hrvatski",
  "srpski",
  "engleski",
  "njemački",
  "švedski",
  "holandski",
  "francuski",
  "italijanski",
  "slovenski",
  "turski",
  "arapski",
] as const;

export interface ProfileInput {
  fullName: string;
  avatarUrl: string | null;
  bio: string;
  languages: string[];
  role: UserRole;
  lives: "bih" | "abroad";
  city: string;
  country: string;
  phone: string;
}

export type ProfileField = "fullName" | "avatarUrl" | "bio" | "languages" | "role" | "city" | "country" | "phone";

const PHONE_RE = /^\+?[0-9][0-9 ()/-]{5,19}$/;

/** Greške po polju. Prazan objekat = sve u redu. */
export function validateProfile(
  v: ProfileInput,
  ctx: { cities: string[]; countries: string[] },
): Partial<Record<ProfileField, string>> {
  const R = PROFILE_RULES;
  const E = t.profileEdit.errors;
  const e: Partial<Record<ProfileField, string>> = {};

  const name = v.fullName.trim();
  if (name.length < R.nameMin || name.length > R.nameMax) e.fullName = E.nameLength;
  if (v.bio.trim().length > R.bioMax) e.bio = E.bioLength;
  if (v.languages.length > R.maxLanguages || v.languages.some((l) => !(LANGUAGES as readonly string[]).includes(l))) {
    e.languages = E.languages;
  }
  if (!["trazim", "nudim", "oboje"].includes(v.role)) e.role = E.role;
  if (v.lives === "bih" && !ctx.cities.includes(v.city)) e.city = E.city;
  if (v.lives === "abroad" && !ctx.countries.includes(v.country)) e.country = E.country;
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = E.phone;
  return e;
}
