import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicDb } from "@/lib/supabase/public";
import { DATA_TAG } from "./tags";
import type { Category, CategoryIcon, City, Currency, Frequency, Listing, ListingStatus, ListingType, Profile, Review, UserRole } from "@/lib/types";


export interface Snapshot {
  /** Vrijeme snimka (za Trust Score: starost računa) */
  now: string;
  categories: Category[];
  cities: City[];
  profiles: Profile[];
  listings: Listing[];
  reviews: Review[];
}

function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`Supabase (${what}): ${res.error.message}`);
  return res.data as T;
}

/**
 * Svi javni podaci iz baze u jednom keširanom snimku.
 * Za MVP (stotine oglasa) filtriranje u memoriji je brže i jednostavnije od mnogo upita;
 * kad bude više podataka, filteri se prebacuju u SQL bez mijenjanja komponenti.
 */
export async function getSnapshot(): Promise<Snapshot> {
  "use cache";
  cacheLife("minutes");
  cacheTag(DATA_TAG);

  const [cats, cits, profs, ratings, lists, revs] = await Promise.all([
    publicDb.from("categories").select("id, slug, name, description, icon, sort_order").order("sort_order"),
    publicDb.from("cities").select("slug, name, locative, sort_order").order("sort_order"),
    publicDb
      .from("profiles")
      .select("id, full_name, avatar_url, role, city, country, bio, languages, phone_verified, id_verified, is_blocked, is_example, created_at")
      .eq("is_blocked", false),
    publicDb.from("profile_ratings").select("profile_id, rating_avg, rating_count"),
    publicDb
      .from("listings")
      .select("id, slug, user_id, type, category_id, title, description, city, frequency, price_min, price_max, currency, images, status, is_featured, is_example, created_at")
      .eq("status", "aktivan"),
    publicDb
      .from("reviews")
      .select("id, reviewee_id, rating, text, reply_text, created_at, reviewer:profiles!reviews_reviewer_id_fkey(full_name, country)"),
  ]);

  const categories: Category[] = must(cats, "kategorije").map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon: c.icon as CategoryIcon,
    sortOrder: c.sort_order,
  }));
  const catSlug = new Map(categories.map((c) => [c.id, c.slug]));

  const cities: City[] = must(cits, "gradovi").map((c) => ({ slug: c.slug, name: c.name, locative: c.locative }));

  const ratingMap = new Map(must(ratings, "ocjene").map((r) => [r.profile_id, r]));
  const profiles: Profile[] = must(profs, "profili").map((p) => {
    const r = p.id ? ratingMap.get(p.id) : undefined;
    return {
      id: p.id,
      fullName: p.full_name,
      avatarUrl: p.avatar_url,
      role: p.role as UserRole,
      city: p.city,
      country: p.country,
      bio: p.bio,
      languages: p.languages,
      idVerified: p.id_verified,
      phoneVerified: p.phone_verified,
      // Potvrda emaila je obavezna za prijavu (PLAN.md 5.6), pa svaki aktivan profil ima potvrđen email
      emailVerified: true,
      createdAt: p.created_at,
      ratingAvg: r?.rating_avg ?? 0,
      ratingCount: r?.rating_count ?? 0,
      // Potvrđene prijave nisu javne; uračunavaju se kad Trust Score pređe u SQL (Faza 2)
      confirmedReports: 0,
      isExample: p.is_example,
    };
  });
  const profileIds = new Set(profiles.map((p) => p.id));

  const listings: Listing[] = must(lists, "oglasi")
    .filter((l) => profileIds.has(l.user_id))
    .map((l) => ({
      id: l.id,
      slug: l.slug,
      userId: l.user_id,
      type: l.type as ListingType,
      categorySlug: catSlug.get(l.category_id) ?? "ostalo",
      title: l.title,
      description: l.description,
      city: l.city,
      frequency: l.frequency as Frequency,
      priceMin: l.price_min,
      priceMax: l.price_max,
      currency: l.currency as Currency,
      images: l.images,
      status: l.status as ListingStatus,
      isFeatured: l.is_featured,
      createdAt: l.created_at,
      isExample: l.is_example,
    }));

  // Kategorija recenzije: prva usluga osobe koja je ocijenjena (razgovori nisu javni)
  const firstCategory = (profileId: string) => listings.find((l) => l.userId === profileId)?.categorySlug ?? "ostalo";
  const reviews: Review[] = must(revs, "recenzije").map((r) => {
    const reviewer = Array.isArray(r.reviewer) ? r.reviewer[0] : r.reviewer;
    return {
      id: r.id,
      revieweeId: r.reviewee_id,
      reviewerName: reviewer?.full_name ?? "Korisnik",
      reviewerCountry: reviewer?.country ?? "BA",
      rating: r.rating as Review["rating"],
      text: r.text,
      categorySlug: firstCategory(r.reviewee_id),
      createdAt: r.created_at,
      replyText: r.reply_text,
      isExample: false,
    };
  });

  return { now: new Date().toISOString(), categories, cities, profiles, listings, reviews };
}
