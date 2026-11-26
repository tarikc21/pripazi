"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Loader2, MessageSquareReply } from "lucide-react";
import { t } from "@/i18n";
import { REVIEW_RULES } from "@/lib/review-rules";
import { replyToReviewAction } from "@/lib/deal-actions";

const M = t.myReviews;

/** Jedan javni odgovor na dobijenu recenziju. */
export function ReplyForm({ reviewId }: { reviewId: number }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <MessageSquareReply className="size-4" aria-hidden />
        {M.reply}
      </button>
    );
  }

  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        if (text.trim().length < REVIEW_RULES.replyMin) return setError(M.replyErrors.short);
        startTransition(async () => {
          const res = await replyToReviewAction(reviewId, text);
          if (res.error) setError(res.error);
        });
      }}
    >
      <label htmlFor={`odgovor-${reviewId}`} className="sr-only">
        {M.reply}
      </label>
      <textarea
        id={`odgovor-${reviewId}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={REVIEW_RULES.replyMax}
        placeholder={M.replyPlaceholder}
        className="w-full resize-y rounded-2xl border border-border bg-surface px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none"
      />
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {M.replySubmit}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-muted hover:text-text"
        >
          {t.reviewForm.cancel}
        </button>
      </div>
    </form>
  );
}
