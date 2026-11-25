import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  Circle,
  CircleCheck,
  HandCoins,
  HeartHandshake,
  IdCard,
  Info,
  LockKeyhole,
  MapPin,
  MapPinned,
  MessagesSquare,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { Category, ListingWithAuthor, Profile, ProviderSummary } from "@/lib/types";
import type { TrustFactorKey } from "@/lib/trust";
import { trustLevel } from "@/lib/trust";
import { t } from "@/i18n";
import { formatPrice, formatRating } from "@/lib/format";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Flag } from "@/components/ui/Flag";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { NovaAvatar, NovaContainer, NovaRating, NovaSectionHeader, NovaVerified } from "./NovaParts";
import { NovaReviews, type NovaReview } from "./NovaReviews";

const nv = t.nova;

const sectionTitle = "text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12]";

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-[10px] text-lg font-bold text-nv-primary-strong underline-offset-4 hover:underline lg:self-auto"
    >
      {children}
      <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

// ---------- Brojke (dokaz odmah ispod hera) ----------

export function NovaStats({
  ratingAvg,
  reviewCount,
  verifiedPct,
  cityCount,
}: {
  ratingAvg: number;
  reviewCount: number;
  verifiedPct: number;
  cityCount: number;
}) {
  const s = nv.stats;
  const items = [
    { Icon: Star, value: reviewCount > 0 ? formatRating(ratingAvg) : "–", label: s.rating, note: s.ratingNote(t.listing.reviews(reviewCount)) },
    { Icon: BadgeCheck, value: `${verifiedPct}%`, label: s.verified, note: s.verifiedNote },
    { Icon: MapPinned, value: String(cityCount), label: s.cities, note: s.citiesNote },
    { Icon: HandCoins, value: "0 KM", label: s.commission, note: s.commissionNote },
  ];
  return (
    <div>
      <h2 className="sr-only">{s.label}</h2>
      {/* gap-px na obojenoj podlozi daje tanke razdjelnike u svakom rasporedu (1, 2 ili 4 kolone) */}
      <dl className="grid gap-px overflow-hidden rounded-[16px] border border-nv-border bg-nv-border shadow-nv-soft sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, value, label, note }) => (
          <div key={label} className="flex flex-col gap-1.5 bg-white p-6">
            <dt className="order-2 text-lg font-bold text-nv-heading">{label}</dt>
            <dd className="order-1 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[10px] bg-nv-tint text-nv-primary-strong">
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="text-[2.5rem] leading-none font-bold text-nv-heading tabular-nums">{value}</span>
            </dd>
            <dd className="order-3 text-base text-nv-muted">{note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// ---------- Usluge ----------

export function NovaCategories({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const c = nv.categories;
  return (
    <section aria-labelledby="nova-usluge" className="bg-white py-16 sm:py-24">
      <NovaContainer>
        <NovaSectionHeader id="nova-usluge" eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const n = counts[cat.slug] ?? 0;
            return (
              <li key={cat.slug} className="flex">
                <Link
                  href={`/${cat.slug}`}
                  className="group flex w-full flex-col rounded-[14px] border border-nv-border bg-white p-6 shadow-nv-soft transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-nv-primary hover:shadow-nv-lift"
                >
                  <span className="grid size-14 place-items-center rounded-[12px] bg-nv-tint text-nv-primary-strong">
                    <CategoryIcon name={cat.icon} className="size-7" />
                  </span>
                  <h3 className="mt-5 text-xl">{cat.name}</h3>
                  <p className="mt-2 text-base text-nv-text">{cat.description}</p>
                  {cat.slug === "briga-o-roditeljima" && (
                    <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-nv-sand px-3 py-1 text-base font-bold text-nv-heading">
                      <Info className="size-[18px]" aria-hidden />
                      {c.notMedical}
                    </p>
                  )}
                  <span className="mt-auto flex items-center justify-between gap-3 pt-6 text-base font-bold text-nv-primary-strong">
                    {n > 0 ? c.offers(n) : c.noOffers}
                    <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </NovaContainer>
    </section>
  );
}

// ---------- Sigurnost: kako znaš kome vjerovati ----------

export interface NovaTrustExample {
  profile: Profile;
  cityName: string;
  factors: { key: TrustFactorKey; points: number; max: number }[];
  total: number;
}

const trustIcons = [IdCard, MessagesSquare, LockKeyhole];

export function NovaTrust({ example }: { example: NovaTrustExample }) {
  const tr = t.home.trust;
  return (
    <section id="sigurnost" aria-labelledby="nova-sigurnost" className="scroll-mt-24 bg-nv-warm py-16 sm:py-24">
      <NovaContainer className="grid items-start gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Tekst ostaje vidljiv dok se uz njega skrola duža kartica s Trust Score-om */}
        <div className="lg:sticky lg:top-28">
          <p className="mb-3 text-base font-bold text-nv-primary">{nv.trust.eyebrow}</p>
          <h2 id="nova-sigurnost" className={sectionTitle}>
            {tr.title}
          </h2>
          <p className="mt-4 text-lg text-nv-text sm:text-xl">{tr.text}</p>
          <ul className="mt-8 flex flex-col gap-6">
            {tr.points.map((p, i) => {
              const Icon = trustIcons[i] ?? ShieldCheck;
              return (
                <li key={p.title} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-white text-nv-primary-strong shadow-nv-soft">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-xl">{p.title}</h3>
                    <p className="mt-1 text-lg text-nv-text">{p.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <TrustDossier {...example} />
      </NovaContainer>
    </section>
  );
}

/** Stvarni profil s razlaganjem Trust Score-a (getTrustExample), kao „certifikat" iz obrasca Trust & Authority. */
function TrustDossier({ profile, cityName, factors, total }: NovaTrustExample) {
  const tt = nv.trust;
  const level = trustLevel(total);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <figure className="rounded-[18px] border border-nv-border bg-white p-6 shadow-nv-lift sm:p-8">
      <figcaption className="text-base font-bold text-nv-primary">{tt.cardTitle}</figcaption>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <NovaAvatar name={profile.fullName} src={profile.avatarUrl} size={64} />
        <div className="min-w-0">
          <p className="text-xl font-bold text-nv-heading">{profile.fullName}</p>
          <p className="flex items-center gap-1.5 text-base text-nv-muted">
            <MapPin className="size-[18px]" aria-hidden />
            {cityName}
          </p>
        </div>
        {profile.idVerified && <NovaVerified className="sm:ml-auto" />}
      </div>

      <div className="mt-6 flex items-center gap-5 rounded-[14px] bg-nv-bg p-5">
        <div className="relative size-28 shrink-0 sm:size-32">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r={radius} fill="none" className="stroke-nv-tint" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              className="stroke-nv-primary"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - total / 100)}
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-center">
            <span>
              <span className="block text-4xl leading-none font-bold text-nv-heading tabular-nums">{total}</span>
              <span className="text-base text-nv-muted">{tt.of100}</span>
            </span>
          </span>
        </div>
        <div>
          <p className="text-base font-bold text-nv-muted">{tt.scoreLabel}</p>
          <p className="text-2xl font-bold text-nv-heading">{t.trust.levels[level]}</p>
        </div>
      </div>

      <ul className="mt-6 flex flex-col gap-3.5">
        {factors.map((f) => {
          const full = f.points >= f.max;
          return (
            <li key={f.key} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5">
              <span className="flex items-center gap-2 text-base text-nv-heading">
                {full ? (
                  <CircleCheck className="size-5 shrink-0 text-nv-accent" aria-hidden />
                ) : (
                  <Circle className="size-5 shrink-0 text-nv-control-border" aria-hidden />
                )}
                {t.home.trust.factors[f.key]}
              </span>
              <span className="text-base text-nv-muted tabular-nums">
                <span aria-hidden>
                  {f.points}/{f.max}
                </span>
                <span className="sr-only">{tt.points(f.points, f.max)}</span>
              </span>
              <span aria-hidden className="col-span-2 h-2 overflow-hidden rounded-full bg-nv-tint">
                <span className="block h-full rounded-full bg-nv-primary" style={{ width: `${(f.points / f.max) * 100}%` }} />
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-nv-border pt-5">
        <Link
          href={`/profil/${profile.id}`}
          className="group inline-flex min-h-11 items-center gap-2 rounded-[10px] text-base font-bold text-nv-primary-strong underline-offset-4 hover:underline"
        >
          {tt.viewProfile}
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
        {profile.isExample && <p className="text-base text-nv-muted">{tt.example}</p>}
      </div>
    </figure>
  );
}

// ---------- Ljudi koji nude pomoć ----------

export function NovaProviders({ providers }: { providers: ProviderSummary[] }) {
  const p = nv.providers;
  return (
    <section aria-labelledby="nova-nude" className="bg-white py-16 sm:py-24">
      <NovaContainer>
        <NovaSectionHeader
          id="nova-nude"
          eyebrow={p.eyebrow}
          title={p.title}
          subtitle={p.subtitle}
          action={<MoreLink href="/nudim">{p.all}</MoreLink>}
        />
        {providers.length === 0 ? (
          <p className="text-lg text-nv-text">{t.lists.offer.empty}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {providers.map((provider) => (
              <li key={provider.profile.id} className="flex">
                <ProviderCard provider={provider} />
              </li>
            ))}
          </ul>
        )}
      </NovaContainer>
    </section>
  );
}

function ProviderCard({ provider }: { provider: ProviderSummary }) {
  const { profile, cityName, categories, priceFrom, currency, coverImage, trustScore, listingSlug } = provider;
  const href = listingSlug ? `/oglas/${listingSlug}` : `/profil/${profile.id}`;
  const level = trustLevel(trustScore);
  return (
    <article className="nv-card group relative flex w-full flex-col overflow-hidden rounded-[14px] border border-nv-border bg-white shadow-nv-soft transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-nv-lift">
      <div className="relative aspect-[16/9] bg-nv-tint sm:aspect-[4/3]">
        <Image
          src={coverImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 92vw"
          className="object-cover"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-base font-bold text-nv-heading shadow-nv-soft">
          <ShieldCheck className="size-[18px] text-nv-primary" aria-hidden />
          <span className="sr-only">{t.trust.label}:</span>
          <span className="tabular-nums">{trustScore}</span>
          <span className="font-normal text-nv-muted">{t.trust.levels[level]}</span>
        </span>
      </div>
      <div className="relative flex flex-1 flex-col gap-3 p-5 pt-10">
        {/* Omotač nosi položaj: NovaAvatar je sam „relative" (zbog slike), pa mu se položaj ne prosljeđuje */}
        <span className="absolute -top-8 left-5 rounded-full ring-4 ring-white">
          <NovaAvatar name={profile.fullName} src={profile.avatarUrl} size={60} />
        </span>
        <h3 className="text-xl">
          <Link href={href} className="nv-card-link after:absolute after:inset-0">
            {profile.fullName}
          </Link>
        </h3>
        <p className="flex items-start gap-1.5 text-base text-nv-muted">
          <MapPin className="mt-1 size-[18px] shrink-0" aria-hidden />
          <span>
            {cityName}
            {categories.length > 0 && ` · ${categories.map((c) => c.name).join(", ")}`}
          </span>
        </p>
        <NovaRating value={profile.ratingAvg} count={profile.ratingCount} />
        {profile.idVerified && <NovaVerified className="w-fit" />}
        <p className="mt-auto border-t border-nv-border pt-3 text-base text-nv-muted">
          {priceFrom !== null ? (
            <>
              {t.listing.priceFrom}{" "}
              <span className="font-bold text-nv-heading">
                {priceFrom} {currency}
              </span>
            </>
          ) : (
            t.listing.priceByAgreement
          )}
        </p>
      </div>
    </article>
  );
}

// ---------- Kako radi ----------

export function NovaHow() {
  const w = nv.how;
  const sides = [
    { key: "seek", data: w.seek, href: "/oglas/novi?tip=trazim", Icon: Search },
    { key: "offer", data: w.offer, href: "/oglas/novi?tip=nudim", Icon: HeartHandshake },
  ] as const;
  return (
    <section id="kako-radi" aria-labelledby="nova-kako" className="scroll-mt-24 bg-nv-bg py-16 sm:py-24">
      <NovaContainer>
        <NovaSectionHeader id="nova-kako" eyebrow={w.eyebrow} title={w.title} subtitle={w.subtitle} center />
        <div className="grid gap-6 lg:grid-cols-2">
          {sides.map(({ key, data, href, Icon }) => (
            <div key={key} className="flex flex-col rounded-[18px] border border-nv-border bg-white p-6 shadow-nv-soft sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-[12px] bg-nv-tint text-nv-primary-strong">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-2xl">{data.title}</h3>
              </div>
              <ol className="mt-8 flex flex-col">
                {data.steps.map((s, i) => (
                  <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0">
                    {i < data.steps.length - 1 && (
                      <span aria-hidden className="absolute top-12 bottom-0 left-[23px] w-0.5 bg-nv-border" />
                    )}
                    <span
                      aria-hidden
                      className="relative grid size-12 shrink-0 place-items-center rounded-full border-2 border-nv-primary bg-white text-lg font-bold text-nv-primary-strong tabular-nums"
                    >
                      {i + 1}
                    </span>
                    <div className="pt-2">
                      <h4 className="text-xl">{s.title}</h4>
                      <p className="mt-1 text-lg text-nv-text">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                href={href}
                className="mt-8 inline-flex h-12 w-fit items-center gap-2 rounded-[10px] bg-nv-primary-strong px-5 text-base font-bold text-white shadow-nv-soft transition-colors hover:bg-nv-heading"
              >
                {data.cta}
                <ArrowRight className="size-5" aria-hidden />
              </Link>
            </div>
          ))}
        </div>
      </NovaContainer>
    </section>
  );
}

// ---------- Ljudi koji traže pomoć ----------

export function NovaRequests({ listings }: { listings: ListingWithAuthor[] }) {
  const q = nv.requests;
  return (
    <section aria-labelledby="nova-traze" className="bg-white py-16 sm:py-24">
      <NovaContainer>
        <NovaSectionHeader
          id="nova-traze"
          eyebrow={q.eyebrow}
          title={q.title}
          subtitle={q.subtitle}
          action={<MoreLink href="/trazim">{q.all}</MoreLink>}
        />
        {listings.length === 0 ? (
          <p className="text-lg text-nv-text">{t.lists.seek.empty}</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-3">
            {listings.map((l) => (
              <li key={l.id} className="flex">
                <RequestCard listing={l} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-10 flex justify-center">
          <Link
            href="/oglas/novi?tip=nudim"
            className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border-2 border-nv-primary-strong bg-white px-5 text-base font-bold text-nv-primary-strong transition-colors hover:bg-nv-tint"
          >
            {q.offerCta}
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </NovaContainer>
    </section>
  );
}

function RequestCard({ listing }: { listing: ListingWithAuthor }) {
  const price = formatPrice(listing.priceMin, listing.priceMax, listing.currency);
  return (
    <article className="nv-card relative flex w-full flex-col gap-4 rounded-[14px] border border-nv-border bg-white p-6 shadow-nv-soft transition-shadow duration-200 hover:shadow-nv-lift">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-nv-tint px-3 py-1 text-base text-nv-heading">
          <CategoryIcon name={listing.category.icon} className="size-[18px] text-nv-primary-strong" />
          {listing.category.name}
        </span>
        <TimeAgo iso={listing.createdAt} className="text-base text-nv-muted" />
      </div>
      <h3 className="text-xl leading-snug">
        <Link href={`/oglas/${listing.slug}`} className="nv-card-link after:absolute after:inset-0">
          {listing.title}
        </Link>
      </h3>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base text-nv-muted">
        <li className="flex items-center gap-1.5">
          <MapPin className="size-[18px]" aria-hidden />
          {listing.cityName}
        </li>
        <li className="flex items-center gap-1.5">
          <CalendarClock className="size-[18px]" aria-hidden />
          {t.listing.frequency[listing.frequency]}
        </li>
      </ul>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-nv-border pt-4 text-base">
        <span className="flex items-center gap-2">
          <Flag country={listing.author.country} />
          <span className="font-bold text-nv-heading">{listing.author.fullName}</span>
        </span>
        <span className="font-bold text-nv-heading">{price ?? t.listing.priceByAgreement}</span>
      </div>
    </article>
  );
}

// ---------- Recenzije ----------

export function NovaReviewsSection({ items, example }: { items: NovaReview[]; example: boolean }) {
  const r = nv.reviews;
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="nova-recenzije" className="bg-nv-warm py-16 sm:py-24">
      <NovaContainer>
        <NovaSectionHeader id="nova-recenzije" eyebrow={r.eyebrow} title={r.title} subtitle={r.description} />
        <NovaReviews items={items} note={example ? r.example : undefined} />
      </NovaContainer>
    </section>
  );
}

// ---------- Česta pitanja ----------

export function NovaFaq() {
  const f = t.home.faq;
  return (
    <section aria-labelledby="nova-faq" className="bg-white py-16 sm:py-24">
      <NovaContainer className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2 id="nova-faq" className={sectionTitle}>
            {f.title}
          </h2>
          <p className="mt-3 text-lg text-nv-text sm:text-xl">{nv.faq.text}</p>
        </div>
        <div className="flex flex-col gap-3">
          {f.items.map((item) => (
            <details key={item.q} className="group rounded-[14px] border border-nv-border bg-white shadow-nv-soft">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-[14px] px-5 py-4 text-lg font-bold text-nv-heading transition-colors hover:bg-nv-bg [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="size-6 shrink-0 text-nv-primary-strong transition-transform duration-200 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-5 pb-5 text-lg text-nv-text">{item.a}</p>
            </details>
          ))}
        </div>
      </NovaContainer>
    </section>
  );
}

// ---------- Završni poziv ----------

export function NovaFinalCta() {
  const f = nv.finalCta;
  const cards = [
    { data: f.seek, primary: "/oglas/novi?tip=trazim", secondary: "/nudim", Icon: Search },
    { data: f.offer, primary: "/oglas/novi?tip=nudim", secondary: "/trazim", Icon: HeartHandshake },
  ];
  return (
    <section aria-labelledby="nova-kreni" className="nv-dark bg-nv-navy-soft py-16 text-nv-on-navy-soft-muted sm:py-24">
      <NovaContainer>
        <h2 id="nova-kreni" className={`${sectionTitle} text-center`}>
          {f.title}
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {cards.map(({ data, primary, secondary, Icon }) => (
            <div key={data.title} className="flex flex-col rounded-[18px] border border-white/20 bg-white/[0.06] p-6 sm:p-8">
              <Icon className="size-8 text-nv-secondary" aria-hidden />
              <h3 className="mt-4 text-2xl">{data.title}</h3>
              <p className="mt-2 text-lg">{data.text}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={primary}
                  className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-white px-5 text-base font-bold text-nv-heading transition-colors hover:bg-nv-tint"
                >
                  {data.primary}
                  <ArrowRight className="size-5" aria-hidden />
                </Link>
                <Link
                  href={secondary}
                  className="inline-flex min-h-11 items-center rounded-[10px] text-base font-bold text-white underline underline-offset-4 hover:no-underline"
                >
                  {data.secondary}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </NovaContainer>
    </section>
  );
}
