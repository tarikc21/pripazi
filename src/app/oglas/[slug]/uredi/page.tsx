import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getCities } from "@/lib/data";
import { createServerSupabase } from "@/lib/supabase/server";
import type { ListingInput } from "@/lib/listing-rules";
import type { Currency, Frequency, ListingType } from "@/lib/types";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ListingForm } from "@/components/listings/ListingForm";

export const metadata: Metadata = {
  title: t.newListing.editTitle,
  robots: { index: false },
};

async function EditListing({ params }: { params: PageProps<"/oglas/[slug]/uredi">["params"] }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/prijava?next=${encodeURIComponent(`/oglas/${slug}/uredi`)}`);

  // Samo vlastiti oglas (i pauziran), nikad obrisan
  const supabase = await createServerSupabase();
  const { data: row } = await supabase
    .from("listings")
    .select("id, type, category_id, title, description, city, frequency, price_min, price_max, currency, images, status")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .neq("status", "obrisan")
    .maybeSingle();
  if (!row) notFound();

  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  const initial: ListingInput = {
    type: row.type as ListingType,
    categorySlug: categories.find((c) => c.id === row.category_id)?.slug ?? "",
    title: row.title,
    description: row.description,
    city: row.city,
    frequency: row.frequency as Frequency,
    priceMin: row.price_min,
    priceMax: row.price_max,
    currency: row.currency as Currency,
    images: row.images,
  };

  return (
    <div className="hero-bg min-h-[70svh]">
      <Container className="max-w-[860px] py-10 sm:py-14">
        <h1 className="mb-6 text-3xl">{t.newListing.editTitle}</h1>
        <div className="rounded-[28px] border border-border bg-surface p-5 shadow-card sm:p-9">
          <ListingForm userId={user.id} categories={categories} cities={cities} initial={initial} listingId={row.id} />
        </div>
      </Container>
    </div>
  );
}

export default function EditListingPage({ params }: PageProps<"/oglas/[slug]/uredi">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditListing params={params} />
    </Suspense>
  );
}
