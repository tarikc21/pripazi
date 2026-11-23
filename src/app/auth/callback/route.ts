import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { DATA_TAG } from "@/lib/data/tags";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import { siteUrl } from "@/lib/site";

/**
 * Povratak iz emaila za potvrdu ili s Google prijave.
 * - ?code=...                  (PKCE: potvrda emaila ili OAuth)
 * - ?token_hash=...&type=...   (ako se email šablon u Supabase-u prebaci na token_hash)
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const supabase = await createServerSupabase();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  // Prva Google prijava pravi novi profil
  if (ok) revalidateTag(DATA_TAG, "max");

  // Produkcija: uvijek fiksna adresa stranice (Host zaglavlju se ne vjeruje).
  // Dev: adresa koju je browser otvorio (localhost ili IP na Wi-Fi mreži; 0.0.0.0 nije upotrebljiv).
  const origin =
    process.env.NODE_ENV === "production"
      ? siteUrl
      : `${url.protocol}//${request.headers.get("host") ?? url.host}`;

  const target = ok
    ? new URL(`${next}${next.includes("?") ? "&" : "?"}potvrdjeno=1`, origin)
    : new URL(`/prijava?greska=link&next=${encodeURIComponent(next)}`, origin);
  return NextResponse.redirect(target);
}
