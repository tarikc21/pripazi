import { BadgeCheck, Lock, MessageSquareQuote } from "lucide-react";
import type { Profile } from "@/lib/types";
import { t } from "@/i18n";
import { Avatar } from "@/components/ui/Avatar";
import { Rating, VerifiedBadge } from "@/components/ui/Badges";
import { FactorList, ScoreRing, type TrustFactors } from "@/components/ui/TrustMeter";

const pointIcons = [BadgeCheck, MessageSquareQuote, Lock];

interface Props {
  profile: Profile;
  cityName: string;
  factors: TrustFactors;
  total: number;
}

/** Sekcija povjerenja: tri pravila + stvarno razlaganje Trust Score-a jednog profila. */
export function TrustSection({ profile, cityName, factors, total }: Props) {
  const tr = t.home.trust;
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

function TrustCard({ profile, cityName, factors, total }: Props) {
  const tr = t.home.trust;
  return (
    <figure className="rounded-[28px] border border-border bg-surface p-6 shadow-float sm:p-8">
      <figcaption className="text-xs font-semibold text-muted">{tr.cardTitle}</figcaption>
      <div className="mt-4 flex items-center gap-5">
        <ScoreRing value={total} />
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

      <FactorList factors={factors} className="mt-6 border-t border-border pt-5" />
    </figure>
  );
}
