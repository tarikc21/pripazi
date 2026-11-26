import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import { reviewOpensAt } from "@/lib/review-rules";

/** Poruke čitamo kao prijavljeni korisnik (RLS: samo učesnici razgovora). Ne kešira se. */

export interface ChatUser {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface ChatMessage {
  id: number;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface ConversationSummary {
  id: number;
  other: ChatUser;
  listing: { slug: string; title: string } | null;
  lastMessage: { body: string; createdAt: string; fromMe: boolean } | null;
  unread: number;
  lastAt: string;
}

async function profilesById(ids: string[]): Promise<Map<string, ChatUser>> {
  if (!ids.length) return new Map();
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", ids);
  return new Map((data ?? []).map((p) => [p.id, { id: p.id, fullName: p.full_name, avatarUrl: p.avatar_url }]));
}

const unknownUser = (id: string): ChatUser => ({ id, fullName: "Korisnik", avatarUrl: null });

export async function getConversations(me: string): Promise<ConversationSummary[]> {
  const supabase = await createServerSupabase();
  const { data: convs } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, created_at, last_message_at, listing:listings(slug, title, status)")
    .or(`user_a.eq.${me},user_b.eq.${me}`)
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .limit(100);
  if (!convs?.length) return [];

  const ids = convs.map((c) => c.id);
  const [{ data: msgs }, people] = await Promise.all([
    supabase
      .from("messages")
      .select("conversation_id, sender_id, body, created_at, read_at")
      .in("conversation_id", ids)
      .order("created_at", { ascending: false })
      .limit(1000),
    profilesById([...new Set(convs.map((c) => (c.user_a === me ? c.user_b : c.user_a)))]),
  ]);

  return convs.map((c) => {
    const otherId = c.user_a === me ? c.user_b : c.user_a;
    const own = (msgs ?? []).filter((m) => m.conversation_id === c.id);
    const last = own[0];
    const listing = Array.isArray(c.listing) ? c.listing[0] : c.listing;
    return {
      id: c.id,
      other: people.get(otherId) ?? unknownUser(otherId),
      listing: listing && listing.status === "aktivan" ? { slug: listing.slug, title: listing.title } : null,
      lastMessage: last ? { body: last.body, createdAt: last.created_at, fromMe: last.sender_id === me } : null,
      unread: own.filter((m) => m.sender_id !== me && !m.read_at).length,
      lastAt: c.last_message_at ?? c.created_at,
    };
  });
}

export async function getConversation(id: number, me: string) {
  const supabase = await createServerSupabase();
  const { data: c } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, a_confirmed_deal, b_confirmed_deal, deal_confirmed_at, listing:listings(slug, title, status, type)")
    .eq("id", id)
    .maybeSingle();
  if (!c || (c.user_a !== me && c.user_b !== me)) return null;

  const otherId = c.user_a === me ? c.user_b : c.user_a;
  const [{ data: msgs }, people, { data: revs }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, sender_id, body, created_at, read_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true })
      .limit(500),
    profilesById([otherId]),
    supabase.from("reviews").select("reviewer_id, rating").eq("conversation_id", id),
  ]);
  const listing = Array.isArray(c.listing) ? c.listing[0] : c.listing;
  return {
    id: c.id,
    meIsA: c.user_a === me,
    other: people.get(otherId) ?? unknownUser(otherId),
    listing: listing && listing.status === "aktivan" ? { slug: listing.slug, title: listing.title } : null,
    deal: { a: c.a_confirmed_deal, b: c.b_confirmed_deal, confirmedAt: c.deal_confirmed_at },
    /** Recenzije iz ovog razgovora: moja (ako postoji) i da li je druga strana već ocijenila */
    myReviewRating: (revs ?? []).find((r) => r.reviewer_id === me)?.rating ?? null,
    otherReviewed: (revs ?? []).some((r) => r.reviewer_id === otherId),
    /** Od kada se smije ostaviti recenzija, i da li je to vrijeme već prošlo (računa se pri zahtjevu) */
    reviewOpensAt: c.deal_confirmed_at ? reviewOpensAt(c.deal_confirmed_at).toISOString() : null,
    reviewOpen: c.deal_confirmed_at ? reviewOpensAt(c.deal_confirmed_at).getTime() <= Date.now() : false,
    messages: (msgs ?? []).map(
      (m): ChatMessage => ({ id: m.id, senderId: m.sender_id, body: m.body, createdAt: m.created_at, readAt: m.read_at }),
    ),
  };
}

/** Broj nepročitanih poruka (za meni). */
export async function getUnreadCount(me: string): Promise<number> {
  const supabase = await createServerSupabase();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .is("read_at", null)
    .neq("sender_id", me);
  return count ?? 0;
}
