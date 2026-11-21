/**
 * Data sloj. Komponente uvijek zovu ove funkcije, nikad mock nizove direktno.
 * Kad se spoji Supabase, samo se tijela ovih funkcija zamijene upitima.
 */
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
import { categories } from "./categories";
import { cities, cityName } from "./cities";
import { img, listings, photos, profiles, reviews } from "./mock";
import { trustBreakdown, trustScore } from "@/lib/trust";

/** Referentni datum za mock podatke (Trust Score, starost računa). */
const MOCK_NOW = new Date("2026-11-21T12:00:00Z");

// ---------- Kategorije i gradovi ----------

export async function getCategories(): Promise<Category[]> {
  return [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCategory(slug: string): Promise<Category | null> {
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getCities(): Promise<City[]> {
  return cities;
}

export async function getCity(slug: string): Promise<City | null> {
  return cities.find((c) => c.slug === slug) ?? null;
}

// ---------- Oglasi ----------

const active = () => listings.filter((l) => l.status === "aktivan");

function withAuthor(l: Listing): ListingWithAuthor {
  const author = profiles.find((p) => p.id === l.userId)!;
  const category = categories.find((c) => c.slug === l.categorySlug)!;
  return { ...l, author, category, cityName: cityName(l.city) };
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
function offerSummary(l: Listing): ProviderSummary {
  const profile = profiles.find((p) => p.id === l.userId)!;
  return {
    profile,
    trustScore: trustScore(profile, MOCK_NOW),
    cityName: cityName(l.city),
    categories: categories.filter((c) => c.slug === l.categorySlug),
    priceFrom: l.priceMin,
    currency: l.currency,
    coverImage: coverImage(l),
    listingSlug: l.slug,
    title: l.title,
  };
}

export async function getLatestListings(opts: { type?: ListingType; limit?: number } = {}): Promise<ListingWithAuthor[]> {
  return active()
    .filter((l) => !opts.type || l.type === opts.type)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, opts.limit ?? 20)
    .map(withAuthor);
}

/** Lista „Nudim" s filterima i sortiranjem (PLAN.md 5.3). */
export async function getOfferListings(f: OfferFilters = {}): Promise<ProviderSummary[]> {
  const items = active()
    .filter((l) => l.type === "nudim")
    .filter((l) => !f.kategorija || l.categorySlug === f.kategorija)
    .filter((l) => !f.grad || l.city === f.grad)
    .map((l) => ({ l, s: offerSummary(l) }))
    .filter(({ s }) => !f.provjereni || s.profile.idVerified)
    .filter(({ s }) => !f.minOcjena || (s.profile.ratingCount > 0 && s.profile.ratingAvg >= f.minOcjena));

  const sort = f.sort ?? "pouzdani";
  items.sort((a, b) => {
    if (sort === "novi") return b.l.createdAt.localeCompare(a.l.createdAt);
    if (sort === "ocjena") return b.s.profile.ratingAvg - a.s.profile.ratingAvg || b.s.profile.ratingCount - a.s.profile.ratingCount;
    return b.s.trustScore - a.s.trustScore;
  });
  return items.map(({ s }) => s);
}

/** Lista „Tražim" s filterima, najnovije prvo (PLAN.md 5.2). */
export async function getSeekListings(f: SeekFilters = {}): Promise<ListingWithAuthor[]> {
  return active()
    .filter((l) => l.type === "trazim")
    .filter((l) => !f.kategorija || l.categorySlug === f.kategorija)
    .filter((l) => !f.grad || l.city === f.grad)
    .filter((l) => !f.ucestalost || l.frequency === f.ucestalost)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(withAuthor);
}

export async function getListingBySlug(slug: string) {
  const l = active().find((x) => x.slug === slug);
  if (!l) return null;
  const author = profiles.find((p) => p.id === l.userId)!;
  return { listing: withAuthor(l), trustScore: trustScore(author, MOCK_NOW), trust: trustBreakdown(author, MOCK_NOW), cover: coverImage(l) };
}

export async function getAllListingSlugs(): Promise<string[]> {
  return active().map((l) => l.slug);
}

/** Slični oglasi: ista vrsta i kategorija, prvo iz istog grada. */
export async function getSimilarListings(l: Listing, limit = 3): Promise<ListingWithAuthor[]> {
  return active()
    .filter((x) => x.id !== l.id && x.type === l.type && x.categorySlug === l.categorySlug)
    .sort((a, b) => Number(b.city === l.city) - Number(a.city === l.city) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
    .map(withAuthor);
}

/** Oglasi za SEO stranicu kategorija + (opcionalno) grad. */
export async function getCategoryCityListings(categorySlug: string, citySlug?: string) {
  const match = (l: Listing) => l.categorySlug === categorySlug && (!citySlug || l.city === citySlug);
  const all = active().filter(match);
  return {
    offers: all.filter((l) => l.type === "nudim").map(offerSummary),
    seeks: all.filter((l) => l.type === "trazim").map(withAuthor),
  };
}

// ---------- Profili ----------

export async function getProfile(id: string): Promise<Profile | null> {
  return profiles.find((p) => p.id === id) ?? null;
}

export async function getAllProfileIds(): Promise<string[]> {
  return profiles.map((p) => p.id);
}

/** Raspodjela ocjena 5★…1★ koja odgovara prosjeku i broju (dok nema stvarnih recenzija u bazi). */
function ratingDistribution(avg: number, count: number): Record<1 | 2 | 3 | 4 | 5, number> {
  const d = { 5: count, 4: 0, 3: 0, 2: 0, 1: 0 };
  let deficit = Math.round(count * (5 - avg));
  // Prvo 5★ → 4★, a ako to nije dovoljno, 4★ → 3★ itd.
  for (const [from, to] of [[5, 4], [4, 3], [3, 2], [2, 1]] as const) {
    while (deficit > 0 && d[from] > 0) {
      d[from]--;
      d[to]++;
      deficit--;
    }
  }
  return d;
}

export async function getProfilePage(id: string) {
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return null;
  const factors = trustBreakdown(profile, MOCK_NOW);
  const own = active()
    .filter((l) => l.userId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(withAuthor);
  const profileReviews: Review[] = reviews
    .filter((r) => r.revieweeId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    profile,
    cityName: cityName(profile.city),
    trust: { factors, total: trustScore(profile, MOCK_NOW) },
    listings: own,
    offers: active()
      .filter((l) => l.userId === id && l.type === "nudim")
      .map(offerSummary),
    reviews: profileReviews,
    distribution: ratingDistribution(profile.ratingAvg, profile.ratingCount),
  };
}

// ---------- Početna ----------

export async function getTopProviders(limit = 4): Promise<ProviderSummary[]> {
  return profiles
    .filter((p) => p.role !== "trazim")
    .map((p): ProviderSummary => {
      const own = active().filter((l) => l.userId === p.id && l.type === "nudim");
      const cats = categories.filter((c) => own.some((l) => l.categorySlug === c.slug));
      const prices = own.map((l) => l.priceMin).filter((n): n is number => n !== null);
      const first = own[0];
      return {
        profile: p,
        trustScore: trustScore(p, MOCK_NOW),
        cityName: cityName(p.city),
        categories: cats,
        priceFrom: prices.length ? Math.min(...prices) : null,
        currency: first?.currency ?? "KM",
        coverImage: first ? coverImage(first) : img(categoryFallbackImage[cats[0]?.slug ?? "ostalo"]),
        listingSlug: first?.slug ?? null,
      };
    })
    .sort((a, b) => b.trustScore - a.trustScore)
    .slice(0, limit);
}

/** Profil s razlaganjem Trust Score-a (primjer na početnoj). */
export async function getTrustExample(profileId = "p-amra") {
  const profile = profiles.find((p) => p.id === profileId)!;
  const factors = trustBreakdown(profile, MOCK_NOW);
  return { profile, cityName: cityName(profile.city), factors, total: trustScore(profile, MOCK_NOW) };
}
