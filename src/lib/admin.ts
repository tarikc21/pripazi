import "server-only";
import { notFound, redirect } from "next/navigation";
import type { ContactTopic } from "@/lib/contact-rules";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import type { VerificationStatus } from "@/lib/verification";

/*
 * Admin panel (PLAN.md 7.1). Sve radi s admin računom preko RLS pravila i funkcija u bazi
 * koje provjeravaju private.is_admin(): bez service role ključa. Ništa se ne kešira.
 */

export async function isAdmin(): Promise<boolean> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.rpc("am_i_admin");
  return data === true;
}

/** Neprijavljen → prijava; prijavljen bez admin prava → 404, kao da stranica ne postoji. */
export async function requireAdmin(path: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/prijava?next=${encodeURIComponent(path)}`);
  if (!(await isAdmin())) notFound();
  return user;
}

export interface AdminCounts {
  pendingVerifications: number;
  unhandledContact: number;
}

export async function getAdminCounts(): Promise<AdminCounts> {
  const supabase = await createServerSupabase();
  const [v, c] = await Promise.all([
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "na_cekanju"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).is("handled_at", null),
  ]);
  return { pendingVerifications: v.count ?? 0, unhandledContact: c.count ?? 0 };
}

interface PersonRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
  city: string | null;
  country: string;
  created_at: string;
}

function one<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}

export interface AdminPerson {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  city: string | null;
  country: string;
  createdAt: string;
}

function person(row: PersonRow | null): AdminPerson {
  return {
    id: row?.id ?? "",
    fullName: row?.full_name ?? "Korisnik",
    avatarUrl: row?.avatar_url ?? null,
    city: row?.city ?? null,
    country: row?.country ?? "BA",
    createdAt: row?.created_at ?? "",
  };
}

export interface PendingVerification {
  id: number;
  createdAt: string;
  person: AdminPerson;
  /** Potpisani linkovi na 10 minuta (privatni bucket) */
  idImageUrl: string | null;
  selfieUrl: string | null;
}

/** Zahtjevi na čekanju, najstariji prvi, s privremenim linkovima na slike. */
export async function getPendingVerifications(): Promise<PendingVerification[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("verification_requests")
    .select("id, created_at, id_image_path, selfie_path, person:profiles(id, full_name, avatar_url, city, country, created_at)")
    .eq("status", "na_cekanju")
    .order("created_at", { ascending: true });
  const rows = data ?? [];

  const paths = rows.flatMap((r) => [r.id_image_path, r.selfie_path]).filter((p): p is string => Boolean(p));
  const signed = new Map<string, string>();
  if (paths.length > 0) {
    const { data: urls } = await supabase.storage.from("verifikacija").createSignedUrls(paths, 600);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }

  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    person: person(one(r.person as PersonRow | PersonRow[] | null)),
    idImageUrl: r.id_image_path ? (signed.get(r.id_image_path) ?? null) : null,
    selfieUrl: r.selfie_path ? (signed.get(r.selfie_path) ?? null) : null,
  }));
}

export interface ReviewedVerification {
  id: number;
  status: VerificationStatus;
  reviewedAt: string | null;
  note: string | null;
  person: AdminPerson;
}

export async function getReviewedVerifications(limit = 20): Promise<ReviewedVerification[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("verification_requests")
    .select("id, status, reviewed_at, admin_note, person:profiles(id, full_name, avatar_url, city, country, created_at)")
    .neq("status", "na_cekanju")
    .order("reviewed_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((r) => ({
    id: r.id,
    status: r.status,
    reviewedAt: r.reviewed_at,
    note: r.admin_note,
    person: person(one(r.person as PersonRow | PersonRow[] | null)),
  }));
}

export interface AdminContactMessage {
  id: number;
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  pagePath: string | null;
  createdAt: string;
  handledAt: string | null;
  fromAccount: boolean;
}

export async function getContactMessages(limit = 200): Promise<AdminContactMessage[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("contact_messages")
    .select("id, name, email, topic, message, page_path, created_at, handled_at, user_id")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    topic: m.topic,
    message: m.message,
    pagePath: m.page_path,
    createdAt: m.created_at,
    handledAt: m.handled_at,
    fromAccount: m.user_id !== null,
  }));
}
