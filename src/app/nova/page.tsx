import type { Metadata } from "next";
import type { Profile } from "@/lib/types";
import { t } from "@/i18n";
import {
  getCategories,
  getCities,
  getLatestListings,
  getOfferListings,
  getProfilePage,
  getTopProviders,
  getTrustExample,
} from "@/lib/data";
import { img, photos } from "@/lib/data/mock";
import { countryNames } from "@/lib/format";
import { NovaHero } from "@/components/nova/NovaHero";
import type { NovaReview } from "@/components/nova/NovaReviews";
import {
  NovaCategories,
  NovaFaq,
  NovaFinalCta,
  NovaHow,
  NovaProviders,
  NovaRequests,
  NovaReviewsSection,
  NovaStats,
  NovaTrust,
} from "@/components/nova/NovaSections";

/** Probni dizajn: ne ide u Google dok se ne odluči da zamijeni početnu. */
export const metadata: Metadata = {
  title: t.nova.meta.title,
  description: t.nova.meta.description,
  robots: { index: false, follow: false },
};

/** Najnovije recenzije pružalaca koji trenutno imaju ponudu (stvarni podaci iz baze). */
async function getRecentReviews(providers: Profile[], categoryName: (slug: string) => string, limit = 6) {
  const pages = await Promise.all(providers.map((p) => getProfilePage(p.id)));
  const all = pages.flatMap((page) => (page ? page.reviews.map((review) => ({ review, profile: page.profile })) : []));
  all.sort((a, b) => b.review.createdAt.localeCompare(a.review.createdAt));
  const picked = all.slice(0, limit);
  const items: NovaReview[] = picked.map(({ review, profile }) => ({
    id: String(review.id),
    name: review.reviewerName,
    country: review.reviewerCountry,
    countryName: countryNames[review.reviewerCountry] ?? review.reviewerCountry,
    rating: review.rating,
    quote: review.text,
    about: profile.fullName,
    service: categoryName(review.categorySlug),
  }));
  return { items, example: picked.some(({ profile }) => profile.isExample) };
}

export default async function NovaPage() {
  const [categories, cities, offers, providers, requests, trust] = await Promise.all([
    getCategories(),
    getCities(),
    getOfferListings(),
    getTopProviders(4),
    getLatestListings({ type: "trazim", limit: 3 }),
    getTrustExample(),
  ]);

  // Brojke za traku ispod hera: računaju se iz trenutnih ponuda
  const offerProfiles = [...new Map(offers.map((o) => [o.profile.id, o.profile])).values()];
  const rated = offerProfiles.filter((p) => p.ratingCount > 0);
  const reviewCount = rated.reduce((sum, p) => sum + p.ratingCount, 0);
  const ratingAvg = reviewCount > 0 ? rated.reduce((sum, p) => sum + p.ratingAvg * p.ratingCount, 0) / reviewCount : 0;
  const verifiedPct = offerProfiles.length
    ? Math.round((offerProfiles.filter((p) => p.idVerified).length / offerProfiles.length) * 100)
    : 0;

  const counts: Record<string, number> = {};
  for (const o of offers) {
    for (const c of o.categories) counts[c.slug] = (counts[c.slug] ?? 0) + 1;
  }

  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;
  const reviews = await getRecentReviews(offerProfiles, categoryName);

  return (
    <>
      <NovaHero
        services={categories.map((c) => ({ value: c.slug, label: c.name }))}
        cities={cities.map((c) => ({ value: c.slug, label: c.name }))}
        image={img(photos.heroHouse, 1800)}
        stats={<NovaStats ratingAvg={ratingAvg} reviewCount={reviewCount} verifiedPct={verifiedPct} cityCount={cities.length} />}
      />
      <NovaCategories categories={categories} counts={counts} />
      <NovaTrust example={trust} />
      <NovaProviders providers={providers} />
      <NovaHow />
      <NovaRequests listings={requests} />
      <NovaReviewsSection items={reviews.items} example={reviews.example} />
      <NovaFaq />
      <NovaFinalCta />
    </>
  );
}
