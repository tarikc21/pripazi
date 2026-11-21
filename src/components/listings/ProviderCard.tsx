import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { ProviderSummary } from "@/lib/types";
import { t } from "@/i18n";
import { Rating, TrustScoreBadge, VerifiedBadge } from "@/components/ui/Badges";
import { Avatar } from "@/components/ui/Avatar";

/** Kartica pružaoca usluge (lista „Nudim", PLAN.md 5.3) */
export function ProviderCard({ provider }: { provider: ProviderSummary }) {
  const { profile, cityName, categories, priceFrom, currency, coverImage, trustScore, listingSlug, title } = provider;
  const href = listingSlug ? `/oglas/${listingSlug}` : `/profil/${profile.id}`;
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-shadow hover:shadow-float">
      <div className="relative aspect-[4/3] overflow-hidden bg-bg-soft">
        <Image
          src={coverImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <TrustScoreBadge score={trustScore} className="absolute top-3 right-3 shadow-card" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={profile.fullName} src={profile.avatarUrl} size={40} />
          <div className="min-w-0">
            <h3 className="truncate text-base">
              <Link href={href} className="after:absolute after:inset-0">
                {profile.fullName}
              </Link>
            </h3>
            <p className="flex items-center gap-1 text-sm text-muted">
              <MapPin className="size-3.5" aria-hidden />
              {cityName}
            </p>
          </div>
        </div>
        {title ? (
          <p className="line-clamp-2 text-sm leading-snug font-medium text-text">{title}</p>
        ) : (
          <p className="text-sm text-muted">{categories.map((c) => c.name).join(" · ")}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <Rating value={profile.ratingAvg} count={profile.ratingCount} />
          {profile.idVerified && <VerifiedBadge />}
        </div>
        <p className="border-t border-border pt-3 text-sm text-muted">
          {priceFrom !== null ? (
            <>
              {t.listing.priceFrom} <span className="font-semibold text-text">{priceFrom} {currency}</span>
            </>
          ) : (
            t.listing.priceByAgreement
          )}
        </p>
      </div>
    </article>
  );
}
