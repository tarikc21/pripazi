import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Flag as FlagIcon, Info, Languages, Mail, MapPin, MessageSquareReply, Phone, Star } from "lucide-react";
import Link from "next/link";
import { t } from "@/i18n";
import { getAllProfileIds, getCategories, getProfilePage } from "@/lib/data";
import { countryNames, formatDate, formatMonthYear, formatRating } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/PageParts";
import { Avatar } from "@/components/ui/Avatar";
import { Flag } from "@/components/ui/Flag";
import { FactorList, ScoreRing } from "@/components/ui/TrustMeter";
import { ProviderCard } from "@/components/listings/ProviderCard";
import { SeekingCard } from "@/components/listings/SeekingCard";

/**
 * Sve poznate adrese se generišu unaprijed (generateStaticParams), a nepoznate vraćaju pravu 404.
 * Zato se params čitaju van Suspense i dev provjera "instant" navigacije je isključena.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getAllProfileIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/profil/[id]">): Promise<Metadata> {
  const { id } = await params;
  const data = await getProfilePage(id);
  if (!data) return {};
  const { profile, cityName } = data;
  const where = cityName || countryNames[profile.country] || "";
  const title = `${profile.fullName}${where ? `, ${where}` : ""}`;
  const description =
    profile.bio ||
    `${profile.fullName} na Pripazi: ocjene, recenzije i Trust Score. Kontakt preko poruka, bez provizije.`;
  return {
    title,
    description: description.slice(0, 155),
    alternates: { canonical: `/profil/${id}` },
    openGraph: { title, description, type: "profile", images: profile.avatarUrl ? [profile.avatarUrl] : undefined },
  };
}

function Badge({ on, icon, label }: { on: boolean; icon: React.ReactNode; label: string }) {
  return (
    <li
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
        on ? "bg-verified-bg text-verified" : "bg-bg-soft text-muted line-through decoration-muted/50",
      )}
    >
      {icon}
      {label}
    </li>
  );
}

export default async function ProfilePage({ params }: PageProps<"/profil/[id]">) {
  const { id } = await params;
  const data = await getProfilePage(id);
  if (!data) notFound();
  const { profile, cityName, trust, listings, offers, reviews, distribution } = data;
  const categories = await getCategories();
  const P = t.profilePage;
  const seekListings = listings.filter((l) => l.type === "trazim");
  const maxBar = Math.max(1, ...Object.values(distribution));

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    url: new URL(`/profil/${id}`, siteUrl).toString(),
    ...(profile.avatarUrl && { image: profile.avatarUrl }),
    ...(cityName && { address: { "@type": "PostalAddress", addressLocality: cityName, addressCountry: "BA" } }),
    ...(profile.ratingCount > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: profile.ratingAvg, reviewCount: profile.ratingCount, bestRating: 5 },
    }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      <div className="hero-bg border-b border-border">
        <Container className="pt-6 pb-10">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: t.listingPage.breadcrumbHome, href: "/" }, { name: profile.fullName }]} />
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar name={profile.fullName} src={profile.avatarUrl} size={104} className="text-2xl ring-4 ring-surface" />
            <div className="min-w-0">
              <h1 className="text-3xl sm:text-[42px]">{profile.fullName}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                <span className="inline-flex items-center gap-1.5">
                  {profile.country === "BA" ? <MapPin className="size-4" aria-hidden /> : <Flag country={profile.country} />}
                  {profile.country === "BA" ? cityName || countryNames.BA : P.lives.abroad(countryNames[profile.country] ?? profile.country)}
                </span>
                <span>
                  {P.memberSince} {formatMonthYear(profile.createdAt)}
                </span>
                {profile.languages.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Languages className="size-4" aria-hidden />
                    {profile.languages.join(", ")}
                  </span>
                )}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Provjere">
                <Badge on={profile.idVerified} icon={<BadgeCheck className="size-3.5" aria-hidden />} label={P.badges.id} />
                <Badge on={profile.phoneVerified} icon={<Phone className="size-3.5" aria-hidden />} label={P.badges.phone} />
                <Badge on={profile.emailVerified} icon={<Mail className="size-3.5" aria-hidden />} label={P.badges.email} />
              </ul>
            </div>
          </div>
        </Container>
      </div>

      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_360px] lg:gap-12 lg:py-14">
        <div className="min-w-0 space-y-12">
          {profile.bio && (
            <section aria-labelledby="o-meni">
              <h2 id="o-meni" className="text-xl">
                {P.about}
              </h2>
              <p className="mt-3 text-lg leading-relaxed">{profile.bio}</p>
            </section>
          )}

          {offers.length > 0 && (
            <section aria-labelledby="usluge">
              <h2 id="usluge" className="mb-4 text-xl">
                {P.services}
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2">
                {offers.map((o) => (
                  <li key={o.listingSlug} className="flex">
                    <ProviderCard provider={o} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {seekListings.length > 0 && (
            <section aria-labelledby="oglasi">
              <h2 id="oglasi" className="mb-4 text-xl">
                {P.activeListings}
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2">
                {seekListings.map((l) => (
                  <li key={l.id} className="flex">
                    <SeekingCard listing={l} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="recenzije">
            <h2 id="recenzije" className="text-xl">
              {P.reviews}
            </h2>
            {profile.ratingCount === 0 ? (
              <p className="mt-3 text-muted">{P.noReviews}</p>
            ) : (
              <>
                <div className="mt-4 grid gap-6 rounded-[24px] border border-border bg-surface p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-6">
                  <div className="text-center sm:pr-6 sm:border-r sm:border-border">
                    <p className="text-5xl font-extrabold tabular-nums">{formatRating(profile.ratingAvg)}</p>
                    <p className="mt-1 flex justify-center gap-0.5" aria-hidden>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={cn("size-4", i <= Math.round(profile.ratingAvg) ? "fill-star text-star" : "text-border")}
                        />
                      ))}
                    </p>
                    <p className="mt-1 text-sm text-muted">{t.listing.reviews(profile.ratingCount)}</p>
                  </div>
                  <ul className="space-y-1.5" aria-label="Raspodjela ocjena">
                    {([5, 4, 3, 2, 1] as const).map((star) => (
                      <li key={star} className="grid grid-cols-[2.5rem_1fr_2rem] items-center gap-3 text-sm">
                        <span className="inline-flex items-center gap-1 text-muted">
                          {star}
                          <Star className="size-3.5 fill-star text-star" aria-hidden />
                        </span>
                        <span className="h-2 overflow-hidden rounded-full bg-bg-soft" aria-hidden>
                          <span className="block h-full rounded-full bg-star" style={{ width: `${(distribution[star] / maxBar) * 100}%` }} />
                        </span>
                        <span className="text-right tabular-nums text-muted">{distribution[star]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <ul className="mt-6 divide-y divide-border">
                  {reviews.map((r) => (
                    <li key={r.id} className="py-6 first:pt-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 font-semibold">
                          <Flag country={r.reviewerCountry} />
                          {r.reviewerName}
                        </p>
                        <p className="text-sm text-muted">{formatDate(r.createdAt)}</p>
                      </div>
                      <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                        <span className="inline-flex gap-0.5" aria-label={`${r.rating} od 5`}>
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className={cn("size-3.5", i <= r.rating ? "fill-star text-star" : "text-border")} aria-hidden />
                          ))}
                        </span>
                        · {categories.find((c) => c.slug === r.categorySlug)?.name}
                      </p>
                      <p className="mt-3 leading-relaxed">{r.text}</p>
                      {r.replyText && (
                        <div className="mt-4 rounded-2xl bg-bg-soft p-4 text-sm">
                          <p className="flex items-center gap-1.5 font-semibold text-primary">
                            <MessageSquareReply className="size-4" aria-hidden />
                            {P.reply}: {profile.fullName}
                          </p>
                          <p className="mt-1 leading-relaxed">{r.replyText}</p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[24px] border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <ScoreRing value={trust.total} />
              <div>
                <p className="font-semibold">{t.trust.label}</p>
                <p className="mt-1 text-sm text-muted">{t.home.trust.text}</p>
              </div>
            </div>
            <details className="group mt-5 border-t border-border pt-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
                {P.trustExplain}
                <span className="transition-transform group-open:rotate-180" aria-hidden>
                  ▾
                </span>
              </summary>
              <FactorList factors={trust.factors} className="mt-4" />
            </details>
          </div>

          <Link
            href={`/prijava?next=${encodeURIComponent(`/profil/${id}`)}`}
            className="inline-flex items-center gap-1.5 px-2 text-sm font-semibold text-danger hover:underline"
          >
            <FlagIcon className="size-4" aria-hidden />
            {P.report}
          </Link>

          {profile.isExample && (
            <p className="flex items-start gap-2 px-2 text-xs text-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {P.example}
            </p>
          )}
        </aside>
      </Container>
    </>
  );
}

