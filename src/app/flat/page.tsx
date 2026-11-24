import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Check, MapPin, MessageCircle, Plus, Search, Star } from "lucide-react";
import { t } from "@/i18n";
import { getCategories, getCities, getOfferListings, getSeekListings, getTopProviders, getTrustExample } from "@/lib/data";
import { formatRating } from "@/lib/format";
import { trustLevel } from "@/lib/trust";
import { Container } from "@/components/ui/Layout";
import { Avatar } from "@/components/ui/Avatar";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Faq, FinalCta } from "@/components/home/Extras";
import { FlatSearchWidget } from "@/components/flat/FlatSearchWidget";

/** Probna „flat" verzija početne (poredi se sa /). Ne indeksira se. */
export const metadata: Metadata = {
  title: "Početna (flat prijedlog)",
  robots: { index: false, follow: false },
};

const tileTones = ["bg-mint", "bg-sand", "bg-accent-soft", "bg-verified-bg"];

export default async function FlatHomePage() {
  const [categories, cities, offers, seeks, top, trust] = await Promise.all([
    getCategories(),
    getCities(),
    getOfferListings(),
    getSeekListings(),
    getTopProviders(4),
    getTrustExample(),
  ]);

  const countBy = (items: { categories?: { slug: string }[]; categorySlug?: string }[]) => {
    const out: Record<string, number> = {};
    for (const i of items) {
      const slug = i.categorySlug ?? i.categories?.[0]?.slug;
      if (slug) out[slug] = (out[slug] ?? 0) + 1;
    }
    return out;
  };
  const counts = { nudim: countBy(offers), trazim: countBy(seeks) };
  const verifiedCount = new Set(offers.filter((o) => o.profile.idVerified).map((o) => o.profile.id)).size;
  const reviewCount = top.reduce((s, p) => s + p.profile.ratingCount, 0);
  const topFactors = [...trust.factors].sort((a, b) => b.max - a.max).slice(0, 3);

  return (
    <>
      {/* ---------- Hero: veliki ravni blok ---------- */}
      <Container className="pt-6 sm:pt-8">
        <section className="grid items-center gap-8 rounded-[32px] bg-mint p-6 sm:p-10 lg:grid-cols-[1fr_480px] lg:gap-12 lg:p-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-primary sm:text-sm">
              <span className="size-2 rounded-full bg-accent" aria-hidden />
              {t.home.eyebrow}
            </p>
            <h1 className="mt-5 text-[40px] leading-[1.04] tracking-[-0.035em] sm:text-6xl">
              Neko ko će pripaziti <span className="text-primary">dok si daleko.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-text/75">{t.home.subtitle}</p>

            <div className="mt-8 flex items-center gap-4">
              <div className="flex -space-x-3">
                {top.slice(0, 4).map((p) => (
                  <Avatar key={p.profile.id} name={p.profile.fullName} src={p.profile.avatarUrl} size={44} className="ring-4 ring-mint" />
                ))}
              </div>
              <p className="text-sm font-semibold">
                {verifiedCount} provjerenih ljudi
                <br />
                <span className="font-normal text-text/70">u {cities.length} gradova BiH</span>
              </p>
            </div>
          </div>

          <FlatSearchWidget categories={categories} cities={cities} counts={counts} />
        </section>
      </Container>

      {/* ---------- Mozaik: tri ravna bloka ---------- */}
      <Container className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Tamni blok */}
        <div className="flex flex-col rounded-[28px] bg-primary-deep p-7 text-on-dark">
          <h2 className="text-2xl leading-tight sm:text-3xl">
            Provjereni ljudi,
            <br />
            stvarne recenzije.
          </h2>
          <div className="mt-6 flex gap-2" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="size-9 rounded-full border-2 border-on-dark/60" style={{ marginLeft: i ? -14 : 0 }} />
            ))}
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-on-dark/20 pt-5">
            <div>
              <dt className="text-xs text-on-dark-muted">Provjeren identitet</dt>
              <dd className="mt-1 text-2xl font-extrabold tabular-nums">{verifiedCount}</dd>
            </div>
            <div>
              <dt className="text-xs text-on-dark-muted">Recenzija</dt>
              <dd className="mt-1 text-2xl font-extrabold tabular-nums">{reviewCount}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/nudim?provjereni=1" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-mint px-4 text-sm font-semibold text-primary-deep hover:bg-surface">
              Samo provjereni
              <BadgeCheck className="size-4" aria-hidden />
            </Link>
            <Link href="#kako-radi" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-on-dark/10 px-4 text-sm font-semibold hover:bg-on-dark/20">
              Kako radi
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>

        {/* Trust Score blok */}
        <Link href={`/profil/${trust.profile.id}`} className="group flex flex-col rounded-[28px] bg-sand p-7 transition-colors hover:bg-[color-mix(in_srgb,var(--sand)_85%,var(--text))]">
          <div className="flex items-center justify-between">
            <p className="font-bold">Trust Score</p>
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Avatar name={trust.profile.fullName} src={trust.profile.avatarUrl} size={36} />
            <p className="text-sm">
              <span className="font-semibold">{trust.profile.fullName}</span> · {trust.cityName}
            </p>
          </div>
          <p className="mt-4 flex items-end gap-3">
            <span className="text-7xl font-extrabold tracking-tight tabular-nums">{trust.total}</span>
            <span className="pb-3 text-sm font-semibold text-primary">{t.trust.levels[trustLevel(trust.total)]}</span>
          </p>
          <ul className="mt-auto space-y-2 pt-5">
            {topFactors.map((f) => (
              <li key={f.key} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-xs">
                <span>{t.home.trust.factors[f.key]}</span>
                <span className="tabular-nums text-muted">
                  {f.points}/{f.max}
                </span>
                <span className="col-span-2 h-1.5 rounded-full bg-surface">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${(f.points / f.max) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </Link>

        {/* Besplatno blok */}
        <div className="flex flex-col rounded-[28px] bg-accent-soft p-7">
          <p className="font-bold">Objava oglasa</p>
          <p className="mt-4 text-7xl font-extrabold tracking-tight tabular-nums">
            0<span className="ml-2 text-3xl">KM</span>
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {t.home.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <Link
            href="/oglas/novi"
            className="mt-auto inline-flex h-12 w-fit items-center gap-2 self-start rounded-full bg-text px-6 text-sm font-semibold text-surface hover:bg-text/85"
          >
            <Plus className="size-4" aria-hidden />
            Objavi oglas
          </Link>
        </div>
      </Container>

      {/* ---------- Kategorije: ravne obojene pločice ---------- */}
      <Container className="mt-20 sm:mt-28">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl">{t.home.categories.title}</h2>
          <Link href="/nudim" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            Sve ponude
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/${c.slug}`} className={`group flex h-full flex-col rounded-[24px] p-5 sm:p-6 ${tileTones[i % tileTones.length]}`}>
                <span className="grid size-12 place-items-center rounded-full bg-surface text-primary">
                  <CategoryIcon name={c.icon} className="size-6" />
                </span>
                <p className="mt-8 text-5xl font-extrabold tracking-tight tabular-nums">{counts.nudim[c.slug] ?? 0}</p>
                <p className="text-xs font-semibold text-muted">ponuda</p>
                <h3 className="mt-4 flex items-center justify-between gap-2 text-lg">
                  {c.name}
                  <ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </h3>
                <p className="mt-1 hidden text-sm text-text/70 sm:block">{c.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* ---------- Najpouzdaniji: ravne kartice ---------- */}
      <Container className="mt-20 sm:mt-28">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl">Najpouzdaniji</h2>
          <Link href="/nudim" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            {t.home.listings.allOffer}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {top.map((p) => (
            <li key={p.profile.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <Link href={p.listingSlug ? `/oglas/${p.listingSlug}` : `/profil/${p.profile.id}`} className="group block rounded-[24px] bg-surface p-3 ring-1 ring-border transition-colors hover:ring-primary/40">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-bg-soft">
                  <Image src={p.coverImage} alt="" fill sizes="(min-width: 1024px) 280px, 80vw" className="object-cover" />
                  <span className="absolute top-2 left-2 rounded-full bg-primary-deep px-2.5 py-1 text-xs font-bold text-on-dark tabular-nums">
                    {p.trustScore}
                  </span>
                </div>
                <div className="px-2 pt-4 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{p.profile.fullName}</p>
                      <p className="flex items-center gap-1 text-sm text-muted">
                        <MapPin className="size-3.5" aria-hidden />
                        {p.cityName}
                      </p>
                    </div>
                    {p.profile.ratingCount > 0 && (
                      <p className="flex items-center gap-1 text-2xl font-extrabold tabular-nums">
                        <Star className="size-5 fill-star text-star" aria-hidden />
                        {formatRating(p.profile.ratingAvg)}
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.categories.map((c) => (
                      <span key={c.slug} className="rounded-full bg-bg px-2.5 py-1 text-xs font-medium">
                        {c.name}
                      </span>
                    ))}
                    {p.profile.idVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-primary">
                        <BadgeCheck className="size-3.5" aria-hidden />
                        {t.listing.verified}
                      </span>
                    )}
                  </div>
                  {p.priceFrom !== null && (
                    <p className="mt-3 text-sm text-muted">
                      od <span className="text-lg font-extrabold text-text">{p.priceFrom}</span> {p.currency}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* ---------- Kako radi: veliki brojevi u blokovima ---------- */}
      <Container className="mt-20 sm:mt-28">
        <h2 id="kako-radi" className="mb-8 scroll-mt-24 text-3xl sm:text-4xl">
          {t.howItWorks.title}
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {t.howItWorks.steps.map((s, i) => {
            const Icon = [Search, MessageCircle, Star][i];
            return (
              <li key={s.title} className={`rounded-[24px] p-6 ${i === 1 ? "bg-primary-deep text-on-dark" : "bg-sand"}`}>
                <div className="flex items-center justify-between">
                  <span className="text-6xl font-extrabold tracking-tight tabular-nums opacity-90">0{i + 1}</span>
                  <span className={`grid size-11 place-items-center rounded-full ${i === 1 ? "bg-on-dark/10" : "bg-surface text-primary"}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-8 text-xl">{s.title}</h3>
                <p className={`mt-2 leading-relaxed ${i === 1 ? "text-on-dark-muted" : "text-text/70"}`}>{s.text}</p>
              </li>
            );
          })}
        </ol>
      </Container>

      {/* ---------- FAQ ---------- */}
      <Container className="mt-20 grid gap-8 sm:mt-28 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 className="text-3xl sm:text-4xl">{t.home.faq.title}</h2>
        <Faq />
      </Container>

      {/* ---------- Završni poziv ---------- */}
      <Container className="mt-20 mb-16 sm:mt-28 sm:mb-24">
        <FinalCta />
      </Container>
    </>
  );
}
