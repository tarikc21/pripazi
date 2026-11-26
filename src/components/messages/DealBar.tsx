"use client";

import { useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Clock, Handshake, Loader2, Star, Undo2 } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { REVIEW_RULES } from "@/lib/review-rules";
import { createReviewAction, setDealConfirmedAction } from "@/lib/deal-actions";

const D = t.deal;
const R = t.reviewForm;

interface Props {
  conversationId: number;
  otherName: string;
  meConfirmed: boolean;
  otherConfirmed: boolean;
  /** Formatiran datum potvrde dogovora (obje strane), ili null */
  confirmedAtLabel: string | null;
  /** Formatiran datum od kada se smije ostaviti recenzija */
  opensAtLabel: string | null;
  reviewOpen: boolean;
  myReviewRating: number | null;
  otherReviewed: boolean;
}

/** Traka u razgovoru: „Dogovorili smo posao" i recenzija nakon 24 h (PLAN.md 5.9, 7.2). */
export function DealBar(p: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  function setConfirmed(value: boolean) {
    setError(null);
    startTransition(async () => {
      const res = await setDealConfirmedAction(p.conversationId, value);
      if (res.error) setError(res.error);
    });
  }

  const both = Boolean(p.confirmedAtLabel);
  const btn =
    "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors disabled:opacity-60";

  return (
    <div className="border-b border-border bg-bg-soft px-4 py-3" aria-live="polite">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-primary" aria-hidden>
          {both ? <CheckCircle2 className="size-5" /> : <Handshake className="size-5" />}
        </span>

        {both ? (
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-primary">{D.both(p.confirmedAtLabel!)}</p>
            {p.myReviewRating !== null ? (
              <p className="text-muted">{D.reviewDone(p.myReviewRating)}</p>
            ) : !p.reviewOpen ? (
              <p className="flex items-center gap-1 text-muted">
                <Clock className="size-3.5" aria-hidden />
                {D.reviewOpensAt(p.opensAtLabel!)}
              </p>
            ) : null}
            {p.otherReviewed && p.myReviewRating === null && <p className="text-xs text-muted">{D.otherReviewed}</p>}
          </div>
        ) : (
          <p className="min-w-0 flex-1 text-sm text-text">
            {p.meConfirmed ? D.youConfirmed : p.otherConfirmed ? D.otherConfirmed : D.confirmHint}
          </p>
        )}

        {both && p.reviewOpen && p.myReviewRating === null && !formOpen && (
          <button type="button" onClick={() => setFormOpen(true)} className={cn(btn, "bg-primary text-on-primary hover:bg-primary-hover")}>
            <Star className="size-4" aria-hidden />
            {D.leaveReview}
          </button>
        )}
        {!both && !p.meConfirmed && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmed(true)}
            className={cn(
              btn,
              p.otherConfirmed
                ? "bg-primary text-on-primary hover:bg-primary-hover"
                : "border border-border bg-surface hover:border-primary hover:text-primary",
            )}
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Handshake className="size-4" aria-hidden />}
            {D.confirm}
          </button>
        )}
        {!both && p.meConfirmed && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmed(false)}
            className={cn(btn, "text-muted hover:text-danger")}
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Undo2 className="size-4" aria-hidden />}
            {D.withdraw}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      {formOpen && <ReviewForm conversationId={p.conversationId} otherName={p.otherName} onCancel={() => setFormOpen(false)} />}
    </div>
  );
}

function ReviewForm({ conversationId, otherName, onCancel }: { conversationId: number; otherName: string; onCancel: () => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = hover || rating;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (rating < 1) return setError(R.errors.rating);
    if (text.trim().length < REVIEW_RULES.textMin) return setError(R.errors.textShort);
    startTransition(async () => {
      const res = await createReviewAction(conversationId, rating, text);
      if (res.error) setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-4 rounded-card bg-surface p-4 shadow-card sm:p-5">
      <p className="font-semibold">{R.title(otherName)}</p>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{R.rating}</legend>
        <div className="flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer p-1" onMouseEnter={() => setHover(n)}>
                <input
                  type="radio"
                  name={`ocjena-${conversationId}`}
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="peer sr-only"
                />
                <span className="sr-only">{R.stars(n)}</span>
                <Star
                  className={cn(
                    "size-8 rounded-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
                    n <= shown ? "fill-star text-star" : "text-border",
                  )}
                  aria-hidden
                />
              </label>
            ))}
          </div>
          {shown > 0 && <span className="text-sm font-semibold text-muted">{R.ratingLabels[shown - 1]}</span>}
        </div>
      </fieldset>

      <div>
        <div className="mb-1.5 flex justify-between text-sm">
          <label htmlFor={`recenzija-${conversationId}`} className="font-semibold">
            {R.text}
          </label>
          <span className="text-muted tabular-nums">{R.chars(text.length, REVIEW_RULES.textMax)}</span>
        </div>
        <textarea
          id={`recenzija-${conversationId}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          maxLength={REVIEW_RULES.textMax}
          placeholder={R.textPlaceholder}
          className="w-full resize-y rounded-2xl border border-border bg-surface px-4 py-3 text-base leading-relaxed outline-none placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none"
        />
        <p className="mt-1.5 text-xs text-muted">{R.publicNote}</p>
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {R.submit}
        </button>
        <button type="button" onClick={onCancel} className="inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold text-muted hover:text-text">
          {R.cancel}
        </button>
      </div>
    </form>
  );
}
