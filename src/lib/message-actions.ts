"use server";

import { redirect } from "next/navigation";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import type { ChatMessage } from "@/lib/messages";

const E = t.messages.errors;
const MAX = 4000;

function checkBody(raw: unknown): { body?: string; error?: string } {
  const body = String(raw ?? "").trim();
  if (!body) return { error: E.empty };
  if (body.length > MAX) return { error: E.tooLong };
  return { body };
}

function dbError(message: string): string {
  return message.includes("Previše poruka") ? E.rateLimit : E.generic;
}

/** Prva poruka s oglasa: nađe postojeći razgovor ili napravi novi, pa šalje poruku. */
export async function sendFirstMessageAction(_prev: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  const slug = String(fd.get("slug") ?? "");
  const { body, error } = checkBody(fd.get("body"));
  if (error) return { error };

  const user = await getCurrentUser();
  if (!user) redirect(`/prijava?next=${encodeURIComponent(`/poruke/novi?oglas=${slug}`)}`);

  const supabase = await createServerSupabase();
  const { data: listing } = await supabase.from("listings").select("id, user_id, status").eq("slug", slug).maybeSingle();
  if (!listing || listing.status !== "aktivan") return { error: E.listingGone };
  if (listing.user_id === user.id) return { error: t.messages.ownListing };

  // Postojeći razgovor o ovom oglasu između ovo dvoje (bilo koji redoslijed)
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("listing_id", listing.id)
    .or(`and(user_a.eq.${user.id},user_b.eq.${listing.user_id}),and(user_a.eq.${listing.user_id},user_b.eq.${user.id})`)
    .maybeSingle();

  let conversationId = existing?.id;
  if (!conversationId) {
    const { data: created, error: convErr } = await supabase
      .from("conversations")
      .insert({ listing_id: listing.id, user_a: user.id, user_b: listing.user_id })
      .select("id")
      .single();
    if (convErr || !created) return { error: E.generic };
    conversationId = created.id;
  }

  const { error: msgErr } = await supabase.from("messages").insert({ conversation_id: conversationId, sender_id: user.id, body: body! });
  if (msgErr) return { error: dbError(msgErr.message) };
  redirect(`/poruke/${conversationId}`);
}

/** Slanje poruke u postojeći razgovor; vraća upisanu poruku (za trenutni prikaz). */
export async function sendMessageAction(conversationId: number, raw: string): Promise<{ message?: ChatMessage; error?: string }> {
  const { body, error } = checkBody(raw);
  if (error) return { error };
  const user = await getCurrentUser();
  if (!user) return { error: E.generic };

  const supabase = await createServerSupabase();
  const { data, error: dbErr } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: user.id, body: body! })
    .select("id, sender_id, body, created_at, read_at")
    .single();
  if (dbErr || !data) return { error: dbError(dbErr?.message ?? "") };
  return { message: { id: data.id, senderId: data.sender_id, body: data.body, createdAt: data.created_at, readAt: data.read_at } };
}

/** Označi poruke druge strane kao pročitane. */
export async function markReadAction(conversationId: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const supabase = await createServerSupabase();
  await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", user.id)
    .is("read_at", null);
}
