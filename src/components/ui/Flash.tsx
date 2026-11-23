"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

/**
 * Kratka potvrda iz URL-a, npr. ?objavljeno=1 ili ?poruka=sacuvano.
 * Čita URL u browseru, pa se koristi unutar <Suspense fallback={null}>.
 */
export function Flash({ param, messages }: { param: string; messages: Record<string, string> }) {
  const value = useSearchParams().get(param);
  const text = value ? messages[value] : undefined;
  if (!text) return null;
  return (
    <p role="status" className="mb-6 flex items-center gap-2 rounded-2xl bg-verified-bg p-4 text-sm font-semibold text-verified">
      <CheckCircle2 className="size-5 shrink-0" aria-hidden />
      {text}
    </p>
  );
}
