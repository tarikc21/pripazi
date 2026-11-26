import type { MetadataRoute } from "next";
import { getAllListingSlugs, getAllProfileIds, getCategories, getCities } from "@/lib/data";
import { siteUrl } from "@/lib/site";

/** sitemap.xml: početna, liste, oglasi, profili, sve SEO stranice usluga i gradova i stranice iz footera. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, profileIds, categories, cities] = await Promise.all([
    getAllListingSlugs(),
    getAllProfileIds(),
    getCategories(),
    getCities(),
  ]);
  const url = (path: string) => new URL(path, siteUrl).toString();
  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/nudim"), changeFrequency: "hourly", priority: 0.9 },
    { url: url("/trazim"), changeFrequency: "hourly", priority: 0.9 },
    ...categories.map((c) => ({ url: url(`/${c.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...categories.flatMap((c) =>
      cities.map((city) => ({ url: url(`/${c.slug}/${city.slug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ),
    ...slugs.map((s) => ({ url: url(`/oglas/${s}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...profileIds.map((id) => ({ url: url(`/profil/${id}`), changeFrequency: "weekly" as const, priority: 0.5 })),
    // Stranice iz footera
    { url: url("/savjeti-za-sigurnost"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/o-nama"), changeFrequency: "monthly", priority: 0.4 },
    { url: url("/kontakt"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/pravila"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/privatnost"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
