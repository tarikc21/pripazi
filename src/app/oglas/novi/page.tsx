import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getCities } from "@/lib/data";
import { emptyListing } from "@/lib/listing-rules";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ListingForm } from "@/components/listings/ListingForm";

export const metadata: Metadata = {
  title: t.newListing.metaTitle,
  robots: { index: false },
};

async function NewListing({ searchParams }: { searchParams: PageProps<"/oglas/novi">["searchParams"] }) {
  const sp = await searchParams;
  const tip = sp.tip === "trazim" || sp.tip === "nudim" ? sp.tip : "";
  const kategorija = typeof sp.kategorija === "string" ? sp.kategorija : "";

  const user = await getCurrentUser();
  if (!user) {
    // Neprijavljen → prijava (s linkom na registraciju), pa nazad na formu
    const back = `/oglas/novi${tip ? `?tip=${tip}` : ""}`;
    redirect(`/prijava?next=${encodeURIComponent(back)}`);
  }

  const [categories, cities] = await Promise.all([getCategories(), getCities()]);
  const initial = {
    ...emptyListing,
    type: tip || (user.role === "nudim" ? "nudim" : user.role === "trazim" ? "trazim" : ""),
    categorySlug: categories.some((c) => c.slug === kategorija) ? kategorija : "",
    city: user.city ?? "",
  } as const;

  return (
    <div className="hero-bg min-h-[70svh]">
      <Container className="max-w-[860px] py-10 sm:py-14">
        <h1 className="sr-only">{t.newListing.title}</h1>
        <div className="rounded-[28px] border border-border bg-surface p-5 shadow-card sm:p-9">
          <ListingForm userId={user.id} categories={categories} cities={cities} initial={{ ...initial }} />
        </div>
      </Container>
    </div>
  );
}

export default function NewListingPage({ searchParams }: PageProps<"/oglas/novi">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewListing searchParams={searchParams} />
    </Suspense>
  );
}
