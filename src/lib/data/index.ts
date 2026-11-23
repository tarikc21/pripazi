/**
 * Data sloj. Komponente uvijek zovu ove funkcije, nikad bazu direktno.
 * Podaci dolaze iz Supabase-a preko keširanog snimka (snapshot.ts).
 */
import "server-only";
import type {
  Category,
  City,
  Listing,
  ListingType,
  ListingWithAuthor,
  OfferFilters,
  Profile,
  ProviderSummary,
  Review,
  SeekFilters,
} from "@/lib/types";
import { img, photos } from "./mock";
import { getSnapshot, type Snapshot } from "./snapshot";
import { trustBreakdown, trustScore } from "@/lib/trust";

// ---------- Pomoćne funkcije nad snimkom ----------

const nowOf = (s: Snapshot) => new Date(s.now);
const cityNameOf = (s: Snapshot, slug: string | null) => (slug ? (s.cities.find((c) => c.slug === slug)?.name ?? slug) : "");

function withAuthor(s: Snapshot, l: Listing): ListingWithAuthor {
  const author = s.profiles.find((p) => p.id === l.userId)!;
  const category = s.categories.find((c) => c.slug === l.categorySlug)!;
  return { ...l, author, category, cityName: cityNameOf(s, l.city) };
}

const categoryFallbackImage: Record<string, string> = {
  "cuvanje-kuce": photos.house2,
  "briga-o-roditeljima": photos.elder1,
  ljubimci: photos.dog2,
  ostalo: photos.tools,
};

export function coverImage(l: Listing): string {
  return l.images[0] ?? img(categoryFallbackImage[l.categorySlug] ?? photos.tools);
}

/** Oglas „Nudim" kao kartica pružaoca usluge. */
function offerSummary(s: Snapshot, l: Listing): ProviderSummary {
  const profile = s.profiles.find((p) => p.id === l.userId)!;
  return {
    profile,
    trustScore: trustScore(profile, nowOf(s)),
    cityName: cityNameOf(s, l.city),
    categories: s.categories.filter((c) => c.slug === l.categorySlug),
    priceFrom: l.priceMin,
    currency: l.currency,
    coverImage: coverImage(l),
    listingSlug: l.slug,
    title: l.title,
  };
}

// ---------- Kategorije i gradovi ----------

export async function getCategories(): Promise<Category[]> {
  return (await getSnapshot()).categories;
}

export async function getCategory(slug: string): Promise<Category | null> {
  return (await getSnapshot()).categories.find((c) => c.slug === slug) ?? null;
}

export async function getCities(): Promise<City[]> {
  return (await getSnapshot()).cities;
}

export async function getCity(slug: string): Promise<City | null> {
  return (await getSnapshot()).cities.find((c) => c.slug === slug) ?? null;
}

// ---------- Oglasi ----------

export async function getLatestListings(opts: { type?: ListingType; limit?: number } = {}): Promise<ListingWithAuthor[]> {
  const s = await getSnapshot();
  return s.listings
    .filter((l) => !opts.type || l.type === opts.type)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, opts.limit ?? 20)
    .map((l) => withAuthor(s, l));
}

/** Lista „Nudim" s filterima i sortiranjem (PLAN.md 5.3). */
export async function getOfferListings(f: OfferFilters = {}): Promise<ProviderSummary[]> {
  const s = await getSnapshot();
  const items = s.listings
    .filter((l) => l.type === "nudim")
    .filter((l) => !f.kategorija || l.categorySlug === f.kategorija)
    .filter((l) => !f.grad || l.city === f.grad)
    .map((l) => ({ l, o: offerSummary(s, l) }))
    .filter(({ o }) => !f.provjereni || o.profile.idVerified)
    .filter(({ o }) => !f.minOcjena || (o.profile.ratingCount > 0 && o.profile.ratingAvg >= f.minOcjena));

  const sort = f.sort ?? "pouzdani";
  items.sort((a, b) => {
    if (sort === "novi") return b.l.createdAt.localeCompare(a.l.createdAt);
    if (sort === "ocjena") return b.o.profile.ratingAvg - a.o.profile.ratingAvg || b.o.profile.ratingCount - a.o.profile.ratingCount;
    return b.o.trustScore - a.o.trustScore;
  });
  return items.map(({ o }) => o);
}

/** Lista „Tražim" s filterima, najnovije prvo (PLAN.md 5.2). */
export async function getSeekListings(f: SeekFilters = {}): Promise<ListingWithAuthor[]> {
  const s = await getSnapshot();
  return s.listings
    .filter((l) => l.type === "trazim")
    .filter((l) => !f.kategorija || l.categorySlug === f.kategorija)
    .filter((l) => !f.grad || l.city === f.grad)
    .filter((l) => !f.ucestalost || l.frequency === f.ucestalost)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((l) => withAuthor(s, l));
}

export async function getListingBySlug(slug: string) {
  const s = await getSnapshot();
  const l = s.listings.find((x) => x.slug === slug);
  if (!l) return null;
  const author = s.profiles.find((p) => p.id === l.userId)!;
  return {
    listing: withAuthor(s, l),
    trustScore: trustScore(author, nowOf(s)),
    trust: trustBreakdown(author, nowOf(s)),
    cover: coverImage(l),
  };
}

export async function getAllListingSlugs(): Promise<string[]> {
  return (await getSnapshot()).listings.map((l) => l.slug);
}

/** Slični oglasi: ista vrsta i kategorija, prvo iz istog grada. */
export async function getSimilarListings(l: Listing, limit = 3): Promise<ListingWithAuthor[]> {
  const s = await getSnapshot();
  return s.listings
    .filter((x) => x.id !== l.id && x.type === l.type && x.categorySlug === l.categorySlug)
    .sort((a, b) => Number(b.city === l.city) - Number(a.city === l.city) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
    .map((x) => withAuthor(s, x));
}

/** Oglasi za SEO stranicu kategorija + (opcionalno) grad. */
export async function getCategoryCityListings(categorySlug: string, citySlug?: string) {
  const s = await getSnapshot();
  const all = s.listings.filter((l) => l.categorySlug === categorySlug && (!citySlug || l.city === citySlug));
  return {
    offers: all.filter((l) => l.type === "nudim").map((l) => offerSummary(s, l)),
    seeks: all.filter((l) => l.type === "trazim").map((l) => withAuthor(s, l)),
  };
}

// ---------- Profili ----------

export async function getProfile(id: string): Promise<Profile | null> {
  return (await getSnapshot()).profiles.find((p) => p.id === id) ?? null;
}

export async function getAllProfileIds(): Promise<string[]> {
  const s = await getSnapshot();
  // Samo profili koji imaju oglas ili recenziju (ostali su prazni i ne trebaju Googleu)
  return s.profiles
    .filter((p) => s.listings.some((l) => l.userId === p.id) || s.reviews.some((r) => r.revieweeId === p.id))
    .map((p) => p.id);
}

function distributionOf(list: Review[]): Record<1 | 2 | 3 | 4 | 5, number> {
  const d = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of list) d[r.rating]++;
  return d;
}

export async function getProfilePage(id: string) {
  const s = await getSnapshot();
  const profile = s.profiles.find((p) => p.id === id);
  if (!profile) return null;
  const own = s.listings
    .filter((l) => l.userId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const profileReviews = s.reviews.filter((r) => r.revieweeId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    profile,
    cityName: cityNameOf(s, profile.city),
    trust: { factors: trustBreakdown(profile, nowOf(s)), total: trustScore(profile, nowOf(s)) },
    listings: own.map((l) => withAuthor(s, l)),
    offers: own.filter((l) => l.type === "nudim").map((l) => offerSummary(s, l)),
    reviews: profileReviews,
    distribution: distributionOf(profileReviews),
  };
}

// ---------- Početna ----------

export async function getTopProviders(limit = 4): Promise<ProviderSummary[]> {
  const s = await getSnapshot();
  return s.profiles
    .filter((p) => s.listings.some((l) => l.userId === p.id && l.type === "nudim"))
    .map((p): ProviderSummary => {
      const own = s.listings.filter((l) => l.userId === p.id && l.type === "nudim");
      const cats = s.categories.filter((c) => own.some((l) => l.categorySlug === c.slug));
      const prices = own.map((l) => l.priceMin).filter((n): n is number => n !== null);
      const first = own[0];
      return {
        profile: p,
        trustScore: trustScore(p, nowOf(s)),
        cityName: cityNameOf(s, p.city),
        categories: cats,
        priceFrom: prices.length ? Math.min(...prices) : null,
        currency: first?.currency ?? "KM",
        coverImage: coverImage(first),
        listingSlug: first?.slug ?? null,
      };
    })
    .sort((a, b) => b.trustScore - a.trustScore)
    .slice(0, limit);
}

/** Najpouzdaniji pružalac usluge s razlaganjem Trust Score-a (primjer na početnoj). */
export async function getTrustExample() {
  const s = await getSnapshot();
  const [top] = await getTopProviders(1);
  const profile = top?.profile ?? s.profiles[0];
  return {
    profile,
    cityName: cityNameOf(s, profile.city),
    factors: trustBreakdown(profile, nowOf(s)),
    total: trustScore(profile, nowOf(s)),
  };
}
