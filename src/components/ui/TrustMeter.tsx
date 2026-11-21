import type { TrustFactorKey } from "@/lib/trust";
import { trustLevel } from "@/lib/trust";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";

export type TrustFactors = { key: TrustFactorKey; points: number; max: number }[];

/** Krug s Trust Score-om (0–100) i oznakom nivoa. */
export function ScoreRing({ value, size = "md" }: { value: number; size?: "sm" | "md" }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" role="img" aria-label={`${t.trust.label}: ${value} od 100, ${t.trust.levels[trustLevel(value)]}`}>
      <svg viewBox="0 0 120 120" className={cn("-rotate-90", size === "sm" ? "size-20" : "size-28 sm:size-32")} aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-bg-soft" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="stroke-primary"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center" aria-hidden>
        <span className="text-center">
          <span className={cn("block font-extrabold tabular-nums", size === "sm" ? "text-xl" : "text-3xl sm:text-4xl")}>{value}</span>
          {size === "md" && (
            <span className="block text-[11px] font-semibold text-primary">{t.trust.levels[trustLevel(value)]}</span>
          )}
        </span>
      </span>
    </div>
  );
}

/** Bodovi po faktorima, s trakama. */
export function FactorList({ factors, className }: { factors: TrustFactors; className?: string }) {
  const tr = t.home.trust;
  return (
    <ul className={cn("space-y-3", className)}>
      {factors.map((f) => (
        <li key={f.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 text-sm">
          <span className={cn(f.points === 0 && "text-muted")}>{tr.factors[f.key]}</span>
          <span className="tabular-nums text-muted">
            <span className="font-semibold text-text">{f.points}</span> {tr.of(f.max)}
          </span>
          <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-bg-soft" aria-hidden>
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(f.points / f.max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
