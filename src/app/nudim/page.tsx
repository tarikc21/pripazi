import type { Metadata } from "next";
import type { Category, City } from "@/lib/types";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCategories, getCities, getOfferListings } from "@/lib/data";
import { filtersToParams, parseOfferFilters } from "@/lib/filters";
import { siteUrl } from "@/lib/site";
import { Container } from "@/components/ui/Layout";
import { Breadcrumbs, CardGridSkeleton, EmptyState, PageHeader } from "@/components/ui/PageParts";
import { Filters } from "@/components/listings/Filters";
import { ProviderCard } from "@/components/listings/ProviderCard";

export const metadata: Metadata = {
  title: t.lists.offer.metaTitle,
  description: t.lists.offer.metaDescription,
  alternates: { canonical: "/nudim" },
};

/** Filteri čitaju URL na serveru, unutar Suspense (URL podaci ne smiju u statički dio stranice). */
async function FiltersSlot({
  searchParams,
  categories,
  cities,
}: {
  searchParams: PageProps<"/nudim">["searchParams"];
  categories: Category[];
  cities: City[];
}) {
  const current = filtersToParams(parseOfferFilters(await searchParams));
  return <Filters kind="offer" categories={categories} cities={cities} current={current} />;
}

async function Results({ searchParams }: { searchParams: PageProps<"/nudim">["searchParams"] }) {
  const filters = parseOfferFilters(await searchParams);
  const items = await getOfferListings(filters);
  if (items.length === 0) {
    return (
      <EmptyState
        title={t.lists.offer.empty}
        text={t.lists.offer.emptyText}
        cta={t.lists.offer.emptyCta}
        href="/oglas/novi?tip=trazim"
      />
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-muted" role="status">
        {t.lists.results(items.length)}
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.listingSlug} className="flex">
            <ProviderCard provider={p} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function OffersPage({ searchParams }: PageProps<"/nudim">) {
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  return (
    <>
      <PageHeader
        title={t.lists.offer.title}
        subtitle={t.lists.offer.subtitle}
        breadcrumbs={
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: t.listingPage.breadcrumbHome, href: "/" }, { name: t.nav.offering }]} />
        }
      />
      <Container className="relative z-10 -mt-6 pb-20">
        <Suspense fallback={<div className="h-[124px] rounded-[24px] border border-border bg-surface" />}>
          <FiltersSlot searchParams={searchParams} categories={categories} cities={cities} />
        </Suspense>
        <div className="mt-8">
          <Suspense fallback={<CardGridSkeleton />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </>
  );
}
