import Image from "next/image";
import type { ReactNode } from "react";
import { BadgeCheck, Star } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatRating, initials } from "@/lib/format";

/*
 * Sitni dijelovi probnog dizajna /nova. Koriste samo tokene `nv-*` (globals.css, blok .nova),
 * pa ne zavise od boja starih stranica.
 */

/** Logo: isti znak kao sada (kućica s tačkom), u novoj paleti. Kućica nasljeđuje boju teksta. */
export function NovaLogo({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const dot = onDark ? "fill-nv-secondary" : "fill-nv-accent";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <path
          d="M5 14.5 16 5l11 9.5V26a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 5 26z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="18.5" r="3.4" className={dot} />
      </svg>
      <span className="wordmark text-[1.65rem]">
        pripazi<span className={onDark ? "text-nv-secondary" : "text-nv-accent"}>.ba</span>
      </span>
    </span>
  );
}

export function NovaAvatar({
  name,
  src,
  size = 44,
  className,
}: {
  name: string;
  src: string | null;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-nv-tint font-bold text-nv-heading",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {src ? <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" /> : initials(name)}
    </span>
  );
}

/** Ocjena: zvjezdica je ukras, broj i broj recenzija su tekst. */
export function NovaRating({ value, count, className }: { value: number; count: number; className?: string }) {
  if (count === 0) {
    return <span className={cn("text-base text-nv-muted", className)}>{t.listing.noReviews}</span>;
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-base", className)}>
      <Star className="size-5 fill-nv-star text-nv-star" aria-hidden />
      <span className="font-bold text-nv-heading">{formatRating(value)}</span>
      <span className="text-nv-muted">({t.listing.reviews(count)})</span>
    </span>
  );
}

export function NovaVerified({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-nv-accent-bg px-3 py-1 text-base font-bold text-nv-accent-deep",
        className,
      )}
    >
      <BadgeCheck className="size-[18px]" aria-hidden />
      {t.listing.verified}
    </span>
  );
}

export function NovaContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-4 sm:px-6", className)}>{children}</div>;
}

/** Zaglavlje sekcije: mala oznaka, naslov, podnaslov i opcionalna radnja desno. */
export function NovaSectionHeader({
  id,
  eyebrow,
  title,
  subtitle,
  action,
  center = false,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  center?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-5 sm:mb-12",
        center ? "items-center text-center" : "lg:flex-row lg:items-end lg:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", center && "mx-auto")}>
        {eyebrow && <p className="mb-3 text-base font-bold text-nv-primary">{eyebrow}</p>}
        <h2 id={id} className="text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12]">
          {title}
        </h2>
        {subtitle && <p className="mt-3 text-lg text-nv-text sm:text-xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
