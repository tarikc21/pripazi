"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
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

/**
 * Adresa za povratak iz emaila i s Google prijave.
 * Produkcija: uvijek fiksna adresa stranice. Dev: adresa koju je browser otvorio,
 * da radi i s telefona na Wi-Fi mreži (npr. http://192.168.0.18:3000).
 * Supabase je prihvata samo ako je na listi Redirect URLs (Authentication → URL Configuration).
 */
async function appOrigin(): Promise<string> {
  if (process.env.NODE_ENV === "production") return siteUrl;
  const host = (await headers()).get("host");
  return host ? `http://${host}` : siteUrl;
}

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
      emailRedirectTo: `${await appOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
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
    options: {
      redirectTo: `${await appOrigin()}/auth/callback?vrsta=google&next=${encodeURIComponent(next)}`,
      // Uvijek ponudi izbor Google računa (npr. kad ih je više na istom računaru)
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect(`/prijava?greska=google&next=${encodeURIComponent(next)}`);
  redirect(data.url);
}

/** Link za novu lozinku. Ne otkriva da li račun s tim emailom postoji. */
export async function requestPasswordResetAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const values = { email: str(fd, "email").toLowerCase() };
  if (!EMAIL_RE.test(values.email)) return { error: E.invalidEmail, values };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
    redirectTo: `${await appOrigin()}/auth/callback?vrsta=lozinka`,
  });
  if (error) return { error: message(error), values };
  return { sentTo: values.email };
}

/** Nova lozinka za prijavljenog korisnika (nakon linka iz emaila ili iz „Moj račun”). */
export async function updatePasswordAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8) return { error: E.weakPassword };
  if (password !== confirm) return { error: E.passwordMismatch };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: E.samePassword };
    if (error.code === "reauthentication_needed") return { error: E.reauthenticate };
    if (error.code === "session_not_found" || error.status === 401) return { error: E.resetLinkInvalid };
    return { error: message(error) };
  }
  refresh();
  redirect("/racun?poruka=lozinka");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  refresh();
  redirect("/");
}
