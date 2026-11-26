import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, ExternalLink, Sparkles } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser, getOwnProfile, safeNext } from "@/lib/auth";
import { getCities } from "@/lib/data";
import { abroadCountries, countryNames } from "@/lib/format";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: t.profileEdit.metaTitle,
  robots: { index: false },
};

const P = t.profileEdit;

async function EditProfile({ searchParams }: { searchParams: PageProps<"/racun/profil">["searchParams"] }) {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun/profil");
  const [profile, allCities, sp] = await Promise.all([getOwnProfile(user.id), getCities(), searchParams]);
  if (!profile) redirect("/prijava?next=/racun/profil");
  // Prva prijava preko Googlea (auth/callback): pozdrav, a nakon snimanja nazad tamo kuda je korisnik krenuo
  const welcome = sp.dobrodoslica === "1";
  const next = typeof sp.next === "string" ? safeNext(sp.next) : undefined;

  const cities = allCities.map((c) => ({ value: c.slug, label: c.name }));
  const countries = abroadCountries
    .map((c) => ({ value: c, label: countryNames[c] }))
    .sort((a, b) => a.label.localeCompare(b.label, "bs"));

  return (
    <div className="hero-bg min-h-[70svh]">
      <Container className="max-w-[760px] py-8 sm:py-12">
        <Link href="/racun" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-primary">
          <ChevronLeft className="size-4" aria-hidden />
          {P.back}
        </Link>
        <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl sm:text-4xl">{P.title}</h1>
            <p className="mt-2 max-w-lg text-muted">{P.subtitle}</p>
          </div>
          <Link
            href={`/profil/${user.id}`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {P.viewPublic}
            <ExternalLink className="size-4" aria-hidden />
          </Link>
        </div>
        {welcome && (
          <div role="status" className="mb-6 flex gap-3 rounded-card bg-verified-bg p-5">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-semibold text-primary">{P.welcomeTitle}</p>
              <p className="mt-1 text-sm leading-relaxed">{P.welcomeText}</p>
            </div>
          </div>
        )}
        <div className="rounded-card bg-surface p-5 shadow-card sm:p-8">
          <ProfileForm
            next={next}
            userId={user.id}
            cities={cities}
            countries={countries}
            initial={{
              fullName: profile.fullName,
              avatarUrl: profile.avatarUrl,
              bio: profile.bio,
              languages: profile.languages,
              role: profile.role,
              lives: profile.country === "BA" ? "bih" : "abroad",
              city: profile.city ?? "",
              country: profile.country === "BA" ? "" : profile.country,
              phone: profile.phone,
            }}
          />
        </div>
      </Container>
    </div>
  );
}

export default function EditProfilePage({ searchParams }: PageProps<"/racun/profil">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProfile searchParams={searchParams} />
    </Suspense>
  );
}
