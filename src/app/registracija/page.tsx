import type { Metadata } from "next";
import { Suspense } from "react";
import { t } from "@/i18n";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { getCities } from "@/lib/data";
import { abroadCountries, countryNames } from "@/lib/format";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/AuthCard";
import { Divider, GoogleButton, RegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: t.auth.register.metaTitle,
  robots: { index: false },
};

const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1";

async function Register({ searchParams }: { searchParams: PageProps<"/registracija">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  // Već prijavljen → pravo tamo kuda je krenuo
  if (await getCurrentUser()) redirect(next);
  const cities = (await getCities()).map((c) => ({ value: c.slug, label: c.name }));
  const countries = abroadCountries
    .map((c) => ({ value: c, label: countryNames[c] }))
    .sort((a, b) => a.label.localeCompare(b.label, "bs"));
  const loginHref = next === "/racun" ? "/prijava" : `/prijava?next=${encodeURIComponent(next)}`;
  return (
    <AuthCard
      title={t.auth.register.title}
      subtitle={t.auth.register.subtitle}
      footer={{ text: t.auth.register.haveAccount, link: t.auth.register.toLogin, href: loginHref }}
    >
      {googleEnabled && (
        <div className="mb-5 space-y-5">
          <GoogleButton next={next} />
          <Divider />
        </div>
      )}
      <RegisterForm next={next} cities={cities} countries={countries} />
    </AuthCard>
  );
}

export default function RegisterPage({ searchParams }: PageProps<"/registracija">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Register searchParams={searchParams} />
    </Suspense>
  );
}
