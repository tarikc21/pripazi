"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { t } from "@/i18n";
import { setContactHandledAction } from "@/lib/admin-actions";

const C = t.admin.contact;

/** Kontakt poruka: označi kao riješenu ili vrati u neriješene. */
export function HandledButton({ id, handled }: { id: number; handled: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await setContactHandledAction(id, !handled);
            setError(Boolean(res.error));
          })
        }
        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : handled ? (
          <RotateCcw className="size-4" aria-hidden />
        ) : (
          <Check className="size-4" aria-hidden />
        )}
        {handled ? C.markUnhandled : C.markHandled}
      </button>
      {error && (
        <span role="alert" className="self-center text-sm text-danger">
          {t.admin.verification.errors.generic}
        </span>
      )}
    </>
  );
}
