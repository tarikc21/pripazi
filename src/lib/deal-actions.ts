"use server";

import { refresh, updateTag } from "next/cache";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { DATA_TAG } from "@/lib/data/tags";
import { REVIEW_RULES, reviewOpensAt } from "@/lib/review-rules";

/*
 * Dogovor i recenzije (PLAN.md 5.9, 7.2).
 * Baza je zadnja linija odbrane: RLS i triggeri dozvoljavaju samo vlastitu potvrdu,
 * zabranjuju povlačenje potvrđenog dogovora, i recenziju tek 24 h nakon dogovora.
 * Ovdje iste provjere radimo ranije, da korisnik dobije jasnu poruku.
 */

export interface ActionResult {
  error?: string;
}

/** Potvrdi ili povuci vlastitu potvrdu dogovora u razgovoru. */
export async function setDealConfirmedAction(conversationId: number, confirmed: boolean): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: t.deal.errors.generic };

  const supabase = await createServerSupabase();
  const { data: c } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, deal_confirmed_at")
    .eq("id", conversationId)
    .maybeSingle();
  if (!c || (c.user_a !== user.id && c.user_b !== user.id)) return { error: t.deal.errors.generic };
  if (c.deal_confirmed_at && !confirmed) return { error: t.deal.errors.locked };

  const change = c.user_a === user.id ? { a_confirmed_deal: confirmed } : { b_confirmed_deal: confirmed };
  const { error } = await supabase.from("conversations").update(change).eq("id", conversationId);
  if (error) return { error: error.message.includes("već potvrđen") ? t.deal.errors.locked : t.deal.errors.generic };

  refresh();
  return {};
}

/** Recenzija druge strane, jednom po razgovoru, tek 24 h nakon potvrde dogovora. */
export async function createReviewAction(conversationId: number, rating: number, text: string): Promise<ActionResult> {
  const E = t.reviewForm.errors;
  const body = String(text ?? "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: E.rating };
  if (body.length < REVIEW_RULES.textMin) return { error: E.textShort };
  if (body.length > REVIEW_RULES.textMax) return { error: E.textLong };

  const user = await getCurrentUser();
  if (!user) return { error: E.generic };

  const supabase = await createServerSupabase();
  const { data: c } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, a_confirmed_deal, b_confirmed_deal, deal_confirmed_at")
    .eq("id", conversationId)
    .maybeSingle();
  if (!c || (c.user_a !== user.id && c.user_b !== user.id)) return { error: E.generic };
  if (!c.a_confirmed_deal || !c.b_confirmed_deal || !c.deal_confirmed_at || reviewOpensAt(c.deal_confirmed_at) > new Date()) {
    return { error: E.tooEarly };
  }

  const revieweeId = c.user_a === user.id ? c.user_b : c.user_a;
  const { error } = await supabase.from("reviews").insert({
    conversation_id: conversationId,
    reviewer_id: user.id,
    reviewee_id: revieweeId,
    rating,
    text: body,
  });
  if (error) return { error: error.code === "23505" ? E.already : E.generic };

  // Prosjek ocjena i Trust Score na javnim stranicama
  updateTag(DATA_TAG);
  refresh();
  return {};
}

/** Jedan javni odgovor vlasnika profila na recenziju koju je dobio. */
export async function replyToReviewAction(reviewId: number, text: string): Promise<ActionResult> {
  const E = t.myReviews.replyErrors;
  const body = String(text ?? "").trim();
  if (body.length < REVIEW_RULES.replyMin) return { error: E.short };
  if (body.length > REVIEW_RULES.replyMax) return { error: E.long };

  const user = await getCurrentUser();
  if (!user) return { error: E.generic };

  const supabase = await createServerSupabase();
  // RLS (reviews_reply_once): samo onaj ko je ocijenjen, i samo dok odgovor još ne postoji
  const { data, error } = await supabase
    .from("reviews")
    .update({ reply_text: body, replied_at: new Date().toISOString() })
    .eq("id", reviewId)
    .eq("reviewee_id", user.id)
    .is("reply_text", null)
    .select("id")
    .maybeSingle();
  if (error) return { error: E.generic };
  if (!data) return { error: E.already };

  updateTag(DATA_TAG);
  refresh();
  return {};
}
