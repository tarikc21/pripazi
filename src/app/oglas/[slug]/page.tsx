import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Flag as FlagIcon, Info, MapPin, MessageCircle, ShieldCheck, Wallet } from "lucide-react";
import { t } from "@/i18n";
import { getAllListingSlugs, getListingBySlug, getSimilarListings } from "@/lib/data";
import { countryNames, formatMonthYear, formatPrice } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { trustLevel } from "@/lib/trust";
import { Container } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/PageParts";
import { ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Pill, Rating, VerifiedBadge } from "@/components/ui/Badges";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Flag } from "@/components/ui/Flag";
import { ScoreRing } from "@/components/ui/TrustMeter";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { Flash } from "@/components/ui/Flash";
import { SeekingCard } from "@/components/listings/SeekingCard";

/**
 * Sve poznate adrese se generišu unaprijed (generateStaticParams), a nepoznate vraćaju pravu 404.
 * Zato se params čitaju van Suspense i dev provjera "instant" navigacije je isključena.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getAllListingSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/oglas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getListingBySlug(slug);
  if (!data) return {};
  const { listing, cover } = data;
  const title = `${listing.title} · ${listing.category.name}, ${listing.cityName}`;
  const description = listing.description.length > 155 ? `${listing.description.slice(0, 152)}…` : listing.description;
  return {
    title,
    description,
    alternates: { canonical: `/oglas/${slug}` },
    openGraph: { title, description, type: "article", images: [{ url: cover, width: 800, height: 600 }] },
  };
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg-soft text-primary" aria-hidden>
        {icon}
      </span>
      <div>
        <dt className="text-xs font-semibold text-muted">{label}</dt>
        <dd className="mt-0.5 font-semibold">{children}</dd>
      </div>
    </div>
  );
}

export default async function ListingPage({ params }: PageProps<"/oglas/[slug]">) {
  const { slug } = await params;
  const data = await getListingBySlug(slug);
  if (!data) notFound();
  const { listing, trustScore, cover } = data;
  const { author, category } = listing;
  const similar = await getSimilarListings(listing);
  const P = t.listingPage;
  const isOffer = listing.type === "nudim";
  const price = formatPrice(listing.priceMin, listing.priceMax, listing.currency) ?? t.listing.priceByAgreement;
  // Poruka: /poruke/novi sam traži prijavu i vraća nazad (PLAN.md 4)
  const messageHref = `/poruke/novi?oglas=${slug}`;
  // Prijava ide preko kontakt forme dok ne bude posebnog dugmeta za prijave (PLAN.md Faza 2)
  const reportHref = `/kontakt?tema=prijava&stranica=${encodeURIComponent(`/oglas/${slug}`)}`;
  const listHref = isOffer ? "/nudim" : "/trazim";

  const serviceLd = isOffer
    ? {
        "@context": "https://schema.org",
        "@type": "Service",
        name: listing.title,
        description: listing.description,
        serviceType: category.name,
        areaServed: { "@type": "City", name: listing.cityName },
        provider: {
          "@type": "Person",
          name: author.fullName,
          url: new URL(`/profil/${author.id}`, siteUrl).toString(),
          ...(author.ratingCount > 0 && {
            aggregateRating: { "@type": "AggregateRating", ratingValue: author.ratingAvg, reviewCount: author.ratingCount },
          }),
        },
        ...(listing.priceMin !== null && {
          offers: { "@type": "Offer", price: listing.priceMin, priceCurrency: listing.currency === "KM" ? "BAM" : "EUR" },
        }),
      }
    : null;

  return (
    <>
      {serviceLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />}
      <div className="hero-bg border-b border-border">
        <Container className="pt-6 pb-8">
          <Suspense fallback={null}>
            <Flash param="objavljeno" messages={{ "1": t.myListings.created }} />
          </Suspense>
          <Breadcrumbs
            siteUrl={siteUrl}
            items={[
              { name: P.breadcrumbHome, href: "/" },
              { name: isOffer ? t.nav.offering : t.nav.seeking, href: listHref },
              { name: category.name, href: `/${category.slug}` },
              { name: listing.cityName, href: `/${category.slug}/${listing.city}` },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Pill className="bg-surface">
              <CategoryIcon name={category.icon} className="size-3.5 text-primary" />
              {category.name}
            </Pill>
            <Pill className="bg-surface">{isOffer ? t.listing.offering : t.listing.seeking}</Pill>
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl leading-tight sm:text-[42px]">{listing.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" aria-hidden />
              {listing.cityName}
            </span>
            <span>
              {P.posted} <TimeAgo iso={listing.createdAt} />
            </span>
          </p>
        </Container>
      </div>

      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_360px] lg:gap-12 lg:py-14">
        <div className="min-w-0">
          {isOffer && (
            <div className="relative mb-8 aspect-[16/10] overflow-hidden rounded-[24px] bg-bg-soft">
              <Image src={cover} alt={listing.title} fill preload sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
            </div>
          )}

          <dl className="grid gap-5 rounded-[24px] border border-border bg-surface p-5 sm:grid-cols-3 sm:p-6">
            <Fact icon={<Wallet className="size-5" />} label={isOffer ? P.price : P.budget}>
              {isOffer && listing.priceMin !== null && listing.priceMax === null ? `${t.listing.priceFrom} ${price}` : price}
            </Fact>
            <Fact icon={<CalendarClock className="size-5" />} label={P.frequency}>
              {t.listing.frequency[listing.frequency]}
            </Fact>
            <Fact icon={<MapPin className="size-5" />} label={P.location}>
              {listing.cityName}
            </Fact>
          </dl>

          <section className="mt-10" aria-labelledby="opis">
            <h2 id="opis" className="text-xl">
              {P.description}
            </h2>
            <p className="mt-3 text-lg leading-relaxed whitespace-pre-line text-text">{listing.description}</p>
          </section>

          <p className="mt-8 flex items-start gap-2 rounded-2xl bg-bg-soft p-4 text-sm text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {P.locationNote}
          </p>

          {listing.isExample && (
            <p className="mt-3 flex items-start gap-2 text-xs text-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {P.example}
            </p>
          )}
        </div>

        {/* Bočna kolona: autor, poruka, sigurnost */}
        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[24px] bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-4">
              <Avatar name={author.fullName} src={author.avatarUrl} size={56} />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{author.fullName}</p>
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  {author.country === "BA" ? (
                    <>
                      <MapPin className="size-3.5" aria-hidden />
                      {author.city ? listing.cityName : countryNames.BA}
                    </>
                  ) : (
                    <>
                      <Flag country={author.country} />
                      {P.livesIn} {countryNames[author.country] ?? author.country}
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Rating value={author.ratingAvg} count={author.ratingCount} />
              {author.idVerified && <VerifiedBadge />}
            </div>

            {isOffer && (
              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-bg p-3">
                <ScoreRing value={trustScore} size="sm" />
                <p className="text-sm text-muted">
                  <span className="font-semibold text-text">
                    {t.trust.label} · {t.trust.levels[trustLevel(trustScore)]}
                  </span>
                  <br />
                  {P.memberSince} {formatMonthYear(author.createdAt)}
                </p>
              </div>
            )}

            <ButtonLink href={messageHref} size="lg" className="mt-5 w-full" icon={<MessageCircle className="size-4" />}>
              {P.sendMessage}
            </ButtonLink>
            <p className="mt-2 text-center text-xs text-muted">{P.sendMessageNote}</p>
            <ButtonLink href={`/profil/${author.id}`} variant="secondary" className="mt-3 w-full">
              {P.viewProfile}
            </ButtonLink>
          </div>

          <div className="rounded-[24px] border border-border bg-surface p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-5 text-primary" aria-hidden />
              {P.safetyTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {P.safety.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm font-semibold">
              <Link href="/savjeti-za-sigurnost" className="inline-flex min-h-10 items-center text-primary hover:underline">
                {P.safetyMore}
              </Link>
              <Link href={reportHref} className="inline-flex min-h-10 items-center gap-1.5 text-danger hover:underline">
                <FlagIcon className="size-4" aria-hidden />
                {P.report}
              </Link>
            </div>
          </div>
        </aside>
      </Container>

      {similar.length > 0 && (
        <section className="border-t border-border bg-bg-soft py-14" aria-labelledby="slicni">
          <Container>
            <h2 id="slicni" className="mb-6 text-2xl sm:text-3xl">
              {P.similar}
            </h2>
            <ul className="grid gap-5 md:grid-cols-3">
              {similar.map((l) => (
                <li key={l.id} className="flex">
                  <SeekingCard listing={l} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}

