"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { DATA_TAG } from "@/lib/data/tags";
import { t } from "@/i18n";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import { siteUrl } from "@/lib/site";
import { cities } from "@/lib/data/cities";
import { abroadCountries } from "@/lib/format";

export interface AuthState {
  error?: string;
  /** Email na koji je poslan link za potvrdu (registracija uspjela) */
  sentTo?: string;
  /** Unesene vrijednosti, da se forma ne isprazni nakon greške (bez lozinke) */
  values?: Record<string, string>;
}

const E = t.auth.errors;

/** Supabase greške → poruke na bosanskom */
function message(err: { code?: string; message: string; status?: number }): string {
  const code = err.code ?? "";
  const msg = err.message.toLowerCase();
  if (code === "invalid_credentials" || msg.includes("invalid login")) return E.invalidCredentials;
  if (code === "email_not_confirmed" || msg.includes("not confirmed")) return E.emailNotConfirmed;
  if (code === "user_already_exists" || msg.includes("already registered")) return E.alreadyRegistered;
  if (code === "weak_password" || msg.includes("password should")) return E.weakPassword;
  if (code.includes("rate_limit") || err.status === 429) return E.rateLimit;
  if (code === "email_address_invalid" || msg.includes("invalid format")) return E.invalidEmail;
  return E.generic;
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signUpAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const values = {
    fullName: str(fd, "fullName"),
    email: str(fd, "email").toLowerCase(),
    role: str(fd, "role") || "trazim",
    lives: str(fd, "lives") || "bih",
    city: str(fd, "city"),
    country: str(fd, "country"),
    next: str(fd, "next"),
  };
  const password = String(fd.get("password") ?? "");

  if (!values.fullName || !values.email || !password) return { error: E.required, values };
  if (values.fullName.length < 2 || values.fullName.length > 80) return { error: E.nameLength, values };
  if (!EMAIL_RE.test(values.email)) return { error: E.invalidEmail, values };
  if (password.length < 8) return { error: E.weakPassword, values };
  if (!["trazim", "nudim", "oboje"].includes(values.role)) values.role = "trazim";
  const inBih = values.lives !== "abroad";
  if (inBih && !cities.some((c) => c.slug === values.city)) return { error: E.chooseCity, values };
  if (!inBih && !abroadCountries.includes(values.country)) return { error: E.chooseCountry, values };

  const next = safeNext(values.next, "/racun");
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password,
    options: {
      data: {
        full_name: values.fullName,
        role: values.role,
        city: inBih ? values.city : null,
        country: inBih ? "BA" : values.country,
      },
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: message(error), values };
  // Supabase iz sigurnosnih razloga ne kaže da email postoji: prazne identities = već registrovan
  if (data.user && data.user.identities?.length === 0) return { error: E.alreadyRegistered, values };
  // Novi profil (trigger u bazi) treba odmah biti vidljiv na javnim stranicama
  updateTag(DATA_TAG);
  // Ako je potvrda emaila isključena u Supabase-u, korisnik je odmah prijavljen
  if (data.session) {
    refresh();
    redirect(next);
  }
  return { sentTo: values.email };
}

export async function signInAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const values = { email: str(fd, "email").toLowerCase(), next: str(fd, "next") };
  const password = String(fd.get("password") ?? "");
  if (!values.email || !password) return { error: E.required, values };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email: values.email, password });
  if (error) return { error: message(error), values };
  // Browser zaboravlja stranice zapamćene dok korisnik nije bio prijavljen (npr. /oglas/novi → /prijava)
  refresh();
  redirect(safeNext(values.next));
}

export async function signInWithGoogleAction(fd: FormData): Promise<void> {
  const next = safeNext(str(fd, "next"));
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect(`/prijava?greska=google&next=${encodeURIComponent(next)}`);
  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  refresh();
  redirect("/");
}
