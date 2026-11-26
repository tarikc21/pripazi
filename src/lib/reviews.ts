import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";

/** Recenzije prijavljenog korisnika (dobijene i date). Ne kešira se. */

export interface MyReview {
  id: number;
  rating: number;
  text: string;
  replyText: string | null;
  createdAt: string;
  /** Druga osoba: za dobijene recenzije autor, za date onaj ko je ocijenjen */
  person: { id: string; fullName: string; avatarUrl: string | null; country: string };
  listing: { slug: string; title: string } | null;
}

interface PersonRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  country: string;
}

interface ListingRow {
  slug: string;
  title: string;
  status: string;
}

interface Row {
  id: number;
  rating: number;
  text: string;
  reply_text: string | null;
  created_at: string;
  person: PersonRow | PersonRow[] | null;
  conversation: { listing: ListingRow | ListingRow[] | null } | { listing: ListingRow | ListingRow[] | null }[] | null;
}

function one<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}

function map(r: Row): MyReview {
  const person = one(r.person);
  const listing = one(one(r.conversation)?.listing);
  return {
    id: r.id,
    rating: r.rating,
    text: r.text,
    replyText: r.reply_text,
    createdAt: r.created_at,
    person: {
      id: person?.id ?? "",
      fullName: person?.full_name ?? "Korisnik",
      avatarUrl: person?.avatar_url ?? null,
      country: person?.country ?? "BA",
    },
    listing: listing && listing.status === "aktivan" ? { slug: listing.slug, title: listing.title } : null,
  };
}

export async function getMyReviews(me: string): Promise<{ received: MyReview[]; given: MyReview[] }> {
  const supabase = await createServerSupabase();
  const base = "id, rating, text, reply_text, created_at, conversation:conversations(listing:listings(slug, title, status))";
  const [{ data: received }, { data: given }] = await Promise.all([
    supabase
      .from("reviews")
      .select(`${base}, person:profiles!reviews_reviewer_id_fkey(id, full_name, avatar_url, country)`)
      .eq("reviewee_id", me)
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select(`${base}, person:profiles!reviews_reviewee_id_fkey(id, full_name, avatar_url, country)`)
      .eq("reviewer_id", me)
      .order("created_at", { ascending: false }),
  ]);
  return {
    received: ((received ?? []) as unknown as Row[]).map(map),
    given: ((given ?? []) as unknown as Row[]).map(map),
  };
}
