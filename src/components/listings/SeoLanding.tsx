import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import type { Category, City, ListingWithAuthor, ProviderSummary } from "@/lib/types";
import { t } from "@/i18n";
import { siteUrl } from "@/lib/site";
import { Container, Section } from "@/components/ui/Layout";
import { Breadcrumbs, PageHeader, type Crumb } from "@/components/ui/PageParts";
import { ButtonLink } from "@/components/ui/Button";
import { ProviderCard } from "@/components/listings/ProviderCard";
import { SeekingCard } from "@/components/listings/SeekingCard";

interface Props {
  category: Category;
  city: City | null;
  cities: City[];
  offers: ProviderSummary[];
  seeks: ListingWithAuthor[];
}

/** SEO stranica „usluga + grad" (PLAN.md 8): naslov, uvod, oglasi, FAQ, linkovi na druge gradove. */
export function SeoLanding({ category, city, cities, offers, seeks }: Props) {
  const S = t.seo;
  const where = city ? city.locative : S.where.all;
  const title = city ? S.cityTitle(category.name, city.locative) : S.categoryTitle(category.name);
  const faq = S.faq(category.name, where);
  const crumbs: Crumb[] = [
    { name: t.listingPage.breadcrumbHome, href: "/" },
    { name: category.name, href: city ? `/${category.slug}` : undefined },
    ...(city ? [{ name: city.name }] : []),
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  const offerHref = `/nudim?kategorija=${category.slug}${city ? `&grad=${city.slug}` : ""}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <PageHeader title={title} subtitle={S.intro[category.slug]?.(where)} breadcrumbs={<Breadcrumbs siteUrl={siteUrl} items={crumbs} />}>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={offerHref}>{t.lists.offer.title}</ButtonLink>
          <ButtonLink href={`/oglas/novi?tip=trazim&kategorija=${category.slug}`} variant="secondary" icon={<Plus className="size-4" />}>
            {t.lists.offer.emptyCta}
          </ButtonLink>
        </div>
      </PageHeader>

      <Section labelledBy="nude">
        <h2 id="nude" className="mb-6 text-2xl sm:text-3xl">
          {S.offersTitle}
        </h2>
        {offers.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((o) => (
              <li key={o.listingSlug} className="flex">
                <ProviderCard provider={o} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-6 text-muted">{S.noneYet}</p>
        )}

        {seeks.length > 0 && (
          <>
            <h2 className="mt-14 mb-6 text-2xl sm:text-3xl">{S.seeksTitle}</h2>
            <ul className="grid gap-5 md:grid-cols-3">
              {seeks.map((l) => (
                <li key={l.id} className="flex">
                  <SeekingCard listing={l} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section tone="soft" labelledBy="faq">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 id="faq" className="text-2xl sm:text-3xl">
            {S.faqTitle}
          </h2>
          <dl className="divide-y divide-border rounded-[24px] border border-border bg-surface">
            {faq.map((i) => (
              <div key={i.q} className="px-5 py-5 sm:px-7">
                <dt className="font-semibold">{i.q}</dt>
                <dd className="mt-2 text-muted">{i.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <section className="bg-bg py-14 sm:py-20" aria-labelledby="gradovi">
        <Container>
          <h2 id="gradovi" className="mb-6 text-2xl">
            {city ? S.otherCities : t.home.cities.title}
          </h2>
          <ul className="flex flex-wrap gap-2.5">
            {cities
              .filter((c) => c.slug !== city?.slug)
              .map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/${category.slug}/${c.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                  >
                    <MapPin className="size-3.5 text-primary" aria-hidden />
                    {category.name} {c.locative}
                  </Link>
                </li>
              ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
