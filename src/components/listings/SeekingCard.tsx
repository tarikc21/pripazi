import Link from "next/link";
import { CalendarClock, MapPin } from "lucide-react";
import type { ListingWithAuthor } from "@/lib/types";
import { t } from "@/i18n";
import { countryNames, formatPrice } from "@/lib/format";
import { Flag } from "@/components/ui/Flag";
import { Pill } from "@/components/ui/Badges";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { TimeAgo } from "@/components/ui/TimeAgo";

/** Kartica oglasa „Tražim" (PLAN.md 5.2) */
export function SeekingCard({ listing }: { listing: ListingWithAuthor }) {
  const price = formatPrice(listing.priceMin, listing.priceMax, listing.currency);
  const { author } = listing;
  return (
    <article className="relative flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card transition-shadow hover:shadow-float">
      <div className="flex items-center justify-between gap-3">
        <Pill>
          <CategoryIcon name={listing.category.icon} className="size-3.5 text-primary" />
          {listing.category.name}
        </Pill>
        <TimeAgo iso={listing.createdAt} className="text-xs text-muted" />
      </div>
      <h3 className="text-lg leading-snug">
        <Link href={`/oglas/${listing.slug}`} className="after:absolute after:inset-0 hover:text-primary">
          {listing.title}
        </Link>
      </h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-1">
          <MapPin className="size-4" aria-hidden />
          {listing.cityName}
        </li>
        <li className="flex items-center gap-1">
          <CalendarClock className="size-4" aria-hidden />
          {t.listing.frequency[listing.frequency]}
        </li>
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span className="flex items-center gap-2">
          <Flag country={author.country} />
          <span className="font-medium">{author.fullName}</span>
          <span className="sr-only">
            ({t.listing.livesIn}: {countryNames[author.country] ?? author.country})
          </span>
        </span>
        <span className="font-semibold text-text">{price ?? t.listing.priceByAgreement}</span>
      </div>
    </article>
  );
}
