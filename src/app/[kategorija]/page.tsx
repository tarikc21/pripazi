import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t } from "@/i18n";
import { getCategories, getCategory, getCategoryCityListings, getCities } from "@/lib/data";
import { SeoLanding } from "@/components/listings/SeoLanding";

/**
 * Sve poznate adrese se generišu unaprijed (generateStaticParams), a nepoznate vraćaju pravu 404.
 * Zato se params čitaju van Suspense i dev provjera "instant" navigacije je isključena.
 */
export const instant = false;

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ kategorija: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[kategorija]">): Promise<Metadata> {
  const { kategorija } = await params;
  const category = await getCategory(kategorija);
  if (!category) return {};
  return {
    title: t.seo.categoryTitle(category.name),
    description: t.seo.metaDescription(category.name, t.seo.where.all),
    alternates: { canonical: `/${category.slug}` },
  };
}

/** SEO stranica kategorije, npr. /cuvanje-kuce */
export default async function CategoryPage({ params }: PageProps<"/[kategorija]">) {
  const { kategorija } = await params;
  const category = await getCategory(kategorija);
  if (!category) notFound();
  const [cities, { offers, seeks }] = await Promise.all([getCities(), getCategoryCityListings(category.slug)]);
  return <SeoLanding category={category} city={null} cities={cities} offers={offers} seeks={seeks} />;
}

