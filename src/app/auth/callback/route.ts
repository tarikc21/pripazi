import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { DATA_TAG } from "@/lib/data/tags";
import type { EmailOtpType, User } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import { siteUrl } from "@/lib/site";

/** Novi korisnik: prva prijava je u istom trenutku kad je račun napravljen. */
function isNewUser(user: User | null): boolean {
  if (!user?.last_sign_in_at) return false;
  return Math.abs(Date.parse(user.last_sign_in_at) - Date.parse(user.created_at)) < 60_000;
}

/**
 * Povratak iz emaila ili s Google prijave.
 * - ?code=...                  PKCE: potvrda emaila, nova lozinka ili Google (zadani email šabloni)
 * - ?token_hash=...&type=...   naši email šabloni (supabase/templates): rade i kad se link otvori na drugom uređaju
 * - ?vrsta=google | lozinka    šta se potvrđuje (postavlja aplikacija u redirectTo); bez toga: potvrda emaila
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const vrsta = url.searchParams.get("vrsta");
  const kind = vrsta === "google" ? "google" : vrsta === "lozinka" || type === "recovery" ? "lozinka" : "email";

  const supabase = await createServerSupabase();
  let user: User | null = null;
  let ok = false;
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    user = data.user;
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
    user = data.user;
  }

  // Prva prijava (email ili Google) pravi novi javni profil
  if (ok) revalidateTag(DATA_TAG, "max");

  // Produkcija: uvijek fiksna adresa stranice (Host zaglavlju se ne vjeruje).
  // Dev: adresa koju je browser otvorio (localhost ili IP na Wi-Fi mreži; 0.0.0.0 nije upotrebljiv).
  const origin =
    process.env.NODE_ENV === "production"
      ? siteUrl
      : `${url.protocol}//${request.headers.get("host") ?? url.host}`;

  let target: string;
  if (!ok) {
    target =
      kind === "lozinka"
        ? "/zaboravljena-lozinka?greska=link"
        : `/prijava?greska=${kind === "google" ? "google" : "link"}&next=${encodeURIComponent(next)}`;
  } else if (kind === "lozinka") {
    target = "/nova-lozinka";
  } else if (kind === "google") {
    // Novi korisnik s Googlea još nije izabrao ulogu ni gdje živi: prvo profil, pa dalje
    target = isNewUser(user) ? `/racun/profil?dobrodoslica=1&next=${encodeURIComponent(next)}` : next;
  } else {
    target = `${next}${next.includes("?") ? "&" : "?"}potvrdjeno=1`;
  }
  return NextResponse.redirect(new URL(target, origin));
}
