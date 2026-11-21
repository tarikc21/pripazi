import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t } from "@/i18n";
import { getCategories, getCategory, getCategoryCityListings, getCities, getCity } from "@/lib/data";
import { SeoLanding } from "@/components/listings/SeoLanding";

/** Sve kombinacije usluga × grad (4 × 31) se generišu unaprijed. */
/**
 * Sve poznate adrese se generišu unaprijed (generateStaticParams), a nepoznate vraćaju pravu 404.
 * Zato se params čitaju van Suspense i dev provjera "instant" navigacije je isključena.
 */
export const instant = false;

export async function generateStaticParams() {
  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  return categories.flatMap((c) => cities.map((city) => ({ kategorija: c.slug, grad: city.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[kategorija]/[grad]">): Promise<Metadata> {
  const { kategorija, grad } = await params;
  const [category, city] = await Promise.all([getCategory(kategorija), getCity(grad)]);
  if (!category || !city) return {};
  return {
    title: t.seo.cityTitle(category.name, city.locative),
    description: t.seo.metaDescription(category.name, city.locative),
    alternates: { canonical: `/${category.slug}/${city.slug}` },
  };
}

/** SEO stranica usluge u gradu, npr. /cuvanje-kuce/bihac */
export default async function CategoryCityPage({ params }: PageProps<"/[kategorija]/[grad]">) {
  const { kategorija, grad } = await params;
  const [category, city] = await Promise.all([getCategory(kategorija), getCity(grad)]);
  if (!category || !city) notFound();
  const [cities, { offers, seeks }] = await Promise.all([getCities(), getCategoryCityListings(category.slug, city.slug)]);
  return <SeoLanding category={category} city={city} cities={cities} offers={offers} seeks={seeks} />;
}

