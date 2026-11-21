"use client";

import { useSyncExternalStore } from "react";
import { t } from "@/i18n";

/** Bosanski oblik imenice uz broj: 1 dan, 2 dana, 5 dana, 21 dan */
function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

function relative(iso: string, now: number): string {
  const sec = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (sec < 3600) return t.listing.postedAgo(plural(Math.max(1, Math.round(sec / 60)), "minutu", "minute", "minuta"));
  if (sec < 86400) return t.listing.postedAgo(plural(Math.round(sec / 3600), "sat", "sata", "sati"));
  if (sec < 86400 * 30) return t.listing.postedAgo(plural(Math.round(sec / 86400), "dan", "dana", "dana"));
  return t.listing.postedAgo(plural(Math.round(sec / (86400 * 30)), "mjesec", "mjeseca", "mjeseci"));
}

const subscribe = () => () => {};

/** Na serveru prikazuje datum, u browseru „prije 2 dana". */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const now = useSyncExternalStore(subscribe, () => Date.now(), () => null);
  const date = new Date(iso);
  const label =
    now === null
      ? `${date.getUTCDate()}.${date.getUTCMonth() + 1}.${date.getUTCFullYear()}.`
      : relative(iso, now);
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {label}
    </time>
  );
}
