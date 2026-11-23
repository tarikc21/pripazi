"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/supabase/env";
import { categories } from "@/lib/data/categories";
import { cities } from "@/lib/data/cities";
import { DATA_TAG } from "@/lib/data/tags";
import { validateListing, type ListingField, type ListingInput } from "@/lib/listing-rules";
import type { ListingStatus } from "@/lib/types";

export interface SaveResult {
  error?: string;
  fieldErrors?: Partial<Record<ListingField, string>>;
}

const E = t.newListing.errors;
const ctx = { categories: categories.map((c) => c.slug), cities: cities.map((c) => c.slug) };

/** Slike smiju biti samo iz korisnikovog foldera u našem bucketu (ne tuđi linkovi). */
function ownImages(images: string[], userId: string): string[] {
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/oglasi/${userId}/`;
  return images.filter((u) => typeof u === "string" && u.startsWith(prefix) && !u.includes(".."));
}

function clean(input: ListingInput) {
  const num = (n: unknown) => (n === null || n === "" || n === undefined ? null : Number(n));
  return {
    ...input,
    title: String(input.title ?? "").trim(),
    description: String(input.description ?? "").trim(),
    priceMin: num(input.priceMin),
    priceMax: num(input.priceMax),
    images: Array.isArray(input.images) ? input.images.slice(0, 5) : [],
  };
}

/** Objava novog oglasa (bez id) ili izmjena postojećeg (s id). */
export async function saveListingAction(raw: ListingInput, id?: number): Promise<SaveResult> {
  const user = await getCurrentUser();
  if (!user) return { error: E.notLoggedIn };

  const input = clean(raw);
  input.images = ownImages(input.images, user.id);
  // Bez donje cijene nema ni gornje
  if (input.priceMin === null) input.priceMax = null;
  const fieldErrors = validateListing(input, ctx);
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const category = categories.find((c) => c.slug === input.categorySlug)!;
  const row = {
    type: input.type as "trazim" | "nudim",
    category_id: category.id,
    title: input.title,
    description: input.description,
    city: input.city,
    frequency: input.frequency,
    price_min: input.priceMin,
    price_max: input.priceMax,
    currency: input.currency,
    images: input.images,
  };

  const supabase = await createServerSupabase();
  let slug: string;

  if (id) {
    // RLS: korisnik može mijenjati samo svoje oglase
    const { data, error } = await supabase.from("listings").update(row).eq("id", id).select("slug, status").maybeSingle();
    if (error) return { error: E.generic };
    if (!data) return { error: E.notFound };
    slug = data.slug;
    updateTag(DATA_TAG);
    redirect(`/racun/oglasi?poruka=sacuvano`);
  }

  const { data: created, error } = await supabase
    .from("listings")
    .insert({ ...row, user_id: user.id, slug: `novi-${crypto.randomUUID()}` })
    .select("id")
    .single();
  if (error || !created) {
    if (error?.message.includes("10 oglasa")) return { error: E.rateLimit };
    return { error: E.generic };
  }
  // Lijepa adresa: /oglas/cuvanje-kuce-cazin-123 (PLAN.md 8)
  slug = `${category.slug}-${input.city}-${created.id}`;
  await supabase.from("listings").update({ slug }).eq("id", created.id);

  updateTag(DATA_TAG);
  redirect(`/oglas/${slug}?objavljeno=1`);
}

/** Pauziraj / aktiviraj / obriši (meko brisanje: status „obrisan", recenzije i razgovori ostaju). */
export async function setListingStatusAction(fd: FormData): Promise<void> {
  const id = Number(fd.get("id"));
  const status = String(fd.get("status")) as ListingStatus;
  if (!Number.isInteger(id) || !["aktivan", "pauziran", "obrisan"].includes(status)) redirect("/racun/oglasi");

  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun/oglasi");

  const supabase = await createServerSupabase();
  await supabase.from("listings").update({ status }).eq("id", id).eq("user_id", user.id);
  updateTag(DATA_TAG);
  const msg = status === "obrisan" ? "obrisano" : status === "pauziran" ? "pauzirano" : "aktivirano";
  redirect(`/racun/oglasi?poruka=${msg}`);
}
