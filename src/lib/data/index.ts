/**
 * Data sloj. Komponente uvijek zovu ove funkcije, nikad mock nizove direktno.
 * Kad se spoji Supabase, samo se tijela ovih funkcija zamijene upitima.
 */
import type { Category, City, ListingType, ListingWithAuthor, Profile, ProviderSummary } from "@/lib/types";
import { categories } from "./categories";
import { cities, cityName } from "./cities";
import { img, listings, photos, profiles } from "./mock";
import { trustBreakdown, trustScore } from "@/lib/trust";

/** Referentni datum za mock podatke (Trust Score, starost računa). */
const MOCK_NOW = new Date("2026-11-21T12:00:00Z");

export async function getCategories(): Promise<Category[]> {
  return [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getCities(): Promise<City[]> {
  return cities;
}

function withAuthor(l: (typeof listings)[number]): ListingWithAuthor {
  const author = profiles.find((p) => p.id === l.userId)!;
  const category = categories.find((c) => c.slug === l.categorySlug)!;
  return { ...l, author, category, cityName: cityName(l.city) };
}

export async function getLatestListings(opts: { type?: ListingType; limit?: number } = {}): Promise<ListingWithAuthor[]> {
  return listings
    .filter((l) => l.status === "aktivan" && (!opts.type || l.type === opts.type))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, opts.limit ?? 20)
    .map(withAuthor);
}

export async function getProfile(id: string): Promise<Profile | null> {
  return profiles.find((p) => p.id === id) ?? null;
}

const categoryFallbackImage: Record<string, string> = {
  "cuvanje-kuce": photos.house2,
  "briga-o-roditeljima": photos.elder1,
  ljubimci: photos.dog2,
  ostalo: photos.tools,
};

export async function getTopProviders(limit = 4): Promise<ProviderSummary[]> {
  return profiles
    .filter((p) => p.role !== "trazim")
    .map((p): ProviderSummary => {
      const own = listings.filter((l) => l.userId === p.id && l.type === "nudim" && l.status === "aktivan");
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
        coverImage: first?.images[0] ?? img(categoryFallbackImage[cats[0]?.slug ?? "ostalo"]),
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
  return { profile, cityName: cityName(profile.city), factors, total: factors.reduce((s, f) => s + f.points, 0) };
}

/** Primjeri za lebdeću karticu u heru. */
export async function getHeroExamples() {
  return [
    { image: img(photos.house3, 600, 400), category: "Čuvanje kuće", city: "Cazin", name: "Amra H.", rating: 4.9, reviews: 23 },
    { image: img(photos.elder2, 600, 400), category: "Briga o roditeljima", city: "Mostar", name: "Mirela S.", rating: 4.7, reviews: 18 },
    { image: img(photos.dog3, 600, 400), category: "Ljubimci", city: "Tuzla", name: "Dženan B.", rating: 4.6, reviews: 12 },
  ];
}
