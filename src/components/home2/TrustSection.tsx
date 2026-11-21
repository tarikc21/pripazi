import { BadgeCheck, Lock, MessageSquareQuote } from "lucide-react";
import type { Profile } from "@/lib/types";
import type { TrustFactorKey } from "@/lib/trust";
import { trustLevel } from "@/lib/trust";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar";
import { Rating, VerifiedBadge } from "@/components/ui/Badges";

const pointIcons = [BadgeCheck, MessageSquareQuote, Lock];

interface Props {
  profile: Profile;
  cityName: string;
  factors: { key: TrustFactorKey; points: number; max: number }[];
  total: number;
}

/** Sekcija povjerenja: tri pravila + stvarno razlaganje Trust Score-a jednog profila. */
export function TrustSection({ profile, cityName, factors, total }: Props) {
  const tr = t.home2.trust;
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <p className="text-sm font-semibold text-primary">{tr.eyebrow}</p>
        <h2 id="povjerenje" className="mt-2 text-3xl leading-tight sm:text-4xl">
          {tr.title}
        </h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{tr.text}</p>
        <ul className="mt-8 space-y-6">
          {tr.points.map((p, i) => {
            const Icon = pointIcons[i];
            return (
              <li key={p.title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-primary shadow-card">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="text-base">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <TrustCard profile={profile} cityName={cityName} factors={factors} total={total} />
    </div>
  );
}

function ScoreRing({ value }: { value: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="size-28 -rotate-90 sm:size-32" aria-hidden>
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
  );
}

function TrustCard({ profile, cityName, factors, total }: Props) {
  const tr = t.home2.trust;
  return (
    <figure className="rounded-[28px] border border-border bg-surface p-6 shadow-float sm:p-8">
      <figcaption className="text-xs font-semibold text-muted">{tr.cardTitle}</figcaption>
      <div className="mt-4 flex items-center gap-5">
        <div className="relative shrink-0">
          <ScoreRing value={total} />
          <span className="absolute inset-0 grid place-items-center">
            <span className="text-center">
              <span className="block text-3xl font-extrabold tabular-nums sm:text-4xl">{total}</span>
              <span className="block text-[11px] font-semibold text-primary">{t.trust.levels[trustLevel(total)]}</span>
            </span>
          </span>
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <Avatar name={profile.fullName} src={profile.avatarUrl} size={36} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{profile.fullName}</p>
              <p className="text-sm text-muted">{cityName}</p>
            </div>
          </div>
          <Rating value={profile.ratingAvg} count={profile.ratingCount} />
          {profile.idVerified && <VerifiedBadge />}
        </div>
      </div>

      <ul className="mt-6 space-y-3 border-t border-border pt-5">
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
    </figure>
  );
}
