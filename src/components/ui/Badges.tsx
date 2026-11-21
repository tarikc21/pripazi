import { BadgeCheck, Star } from "lucide-react";
import type { ReactNode } from "react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatRating } from "@/lib/format";
import { trustLevel } from "@/lib/trust";

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-bg-soft px-2.5 py-1 text-xs font-medium text-text",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-verified-bg px-2.5 py-1 text-xs font-semibold text-verified",
        className,
      )}
    >
      <BadgeCheck className="size-3.5" aria-hidden />
      {t.listing.verified}
    </span>
  );
}

export function Rating({ value, count, className }: { value: number; count: number; className?: string }) {
  if (count === 0) {
    return <span className={cn("text-sm text-muted", className)}>{t.listing.noReviews}</span>;
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="size-4 fill-star text-star" aria-hidden />
      <span className="font-semibold text-text">{formatRating(value)}</span>
      <span className="text-muted">({t.listing.reviews(count)})</span>
    </span>
  );
}

const levelStyles = {
  novi: "bg-bg-soft text-muted",
  pouzdan: "bg-verified-bg text-verified",
  vrloPouzdan: "bg-primary text-on-primary",
} as const;

export function TrustScoreBadge({ score, className }: { score: number; className?: string }) {
  const level = trustLevel(score);
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", levelStyles[level], className)}
      title={`${t.trust.label}: ${score}/100`}
    >
      <span className="tabular-nums">{score}</span>
      <span className="font-medium opacity-90">{t.trust.levels[level]}</span>
    </span>
  );
}
