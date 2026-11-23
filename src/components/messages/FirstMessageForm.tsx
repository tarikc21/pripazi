"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, SendHorizontal } from "lucide-react";
import { t } from "@/i18n";
import { sendFirstMessageAction } from "@/lib/message-actions";

/** Prva poruka vlasniku oglasa (otvara razgovor). */
export function FirstMessageForm({ slug, ownerName }: { slug: string; ownerName: string }) {
  const [state, action, pending] = useActionState(sendFirstMessageAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <div>
        <label htmlFor="body" className="mb-1.5 block text-sm font-semibold">
          {t.messages.firstMessageHint(ownerName)}
        </label>
        <textarea
          id="body"
          name="body"
          required
          rows={6}
          maxLength={4000}
          placeholder={t.messages.firstPlaceholder}
          className="w-full resize-y rounded-2xl border border-border bg-surface px-4 py-3 text-base leading-relaxed outline-none placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/15 focus-visible:outline-none"
        />
      </div>
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <SendHorizontal className="size-4" aria-hidden />}
        {t.messages.send}
      </button>
    </form>
  );
}
