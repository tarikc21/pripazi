import type { Metadata } from "next";
import type { Category, City } from "@/lib/types";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCategories, getCities, getSeekListings } from "@/lib/data";
import { filtersToParams, parseSeekFilters } from "@/lib/filters";
import { siteUrl } from "@/lib/site";
import { Container } from "@/components/ui/Layout";
import { Breadcrumbs, CardGridSkeleton, EmptyState, PageHeader } from "@/components/ui/PageParts";
import { Filters } from "@/components/listings/Filters";
import { SeekingCard } from "@/components/listings/SeekingCard";

export const metadata: Metadata = {
  title: t.lists.seek.metaTitle,
  description: t.lists.seek.metaDescription,
  alternates: { canonical: "/trazim" },
};

/** Filteri čitaju URL na serveru, unutar Suspense (URL podaci ne smiju u statički dio stranice). */
async function FiltersSlot({
  searchParams,
  categories,
  cities,
}: {
  searchParams: PageProps<"/trazim">["searchParams"];
  categories: Category[];
  cities: City[];
}) {
  const current = filtersToParams(parseSeekFilters(await searchParams));
  return <Filters kind="seek" categories={categories} cities={cities} current={current} />;
}

async function Results({ searchParams }: { searchParams: PageProps<"/trazim">["searchParams"] }) {
  const items = await getSeekListings(parseSeekFilters(await searchParams));
  if (items.length === 0) {
    return (
      <EmptyState
        title={t.lists.seek.empty}
        text={t.lists.seek.emptyText}
        cta={t.lists.seek.emptyCta}
        href="/oglas/novi?tip=nudim"
      />
    );
  }
  return (
    <>
      <p className="mb-4 text-sm text-muted" role="status">
        {t.lists.results(items.length)}
      </p>
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((l) => (
          <li key={l.id} className="flex">
            <SeekingCard listing={l} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function SeekPage({ searchParams }: PageProps<"/trazim">) {
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  return (
    <>
      <PageHeader
        title={t.lists.seek.title}
        subtitle={t.lists.seek.subtitle}
        breadcrumbs={
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: t.listingPage.breadcrumbHome, href: "/" }, { name: t.nav.seeking }]} />
        }
      />
      <Container className="relative z-10 -mt-6 pb-20">
        <Suspense fallback={<div className="h-[124px] rounded-[24px] border border-border bg-surface" />}>
          <FiltersSlot searchParams={searchParams} categories={categories} cities={cities} />
        </Suspense>
        <div className="mt-8">
          <Suspense fallback={<CardGridSkeleton count={3} />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </>
  );
}
