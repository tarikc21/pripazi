import type { Metadata } from "next";
import { Suspense } from "react";
import { t } from "@/i18n";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/AuthCard";
import { Divider, GoogleButton, LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: t.auth.login.metaTitle,
  robots: { index: false },
};

const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1";

async function Login({ searchParams }: { searchParams: PageProps<"/prijava">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  // Već prijavljen → pravo tamo kuda je krenuo
  if (await getCurrentUser()) redirect(next);
  const greska = typeof sp.greska === "string" ? sp.greska : undefined;
  const initialError =
    greska === "link"
      ? t.auth.errors.linkInvalid
      : greska === "google"
        ? t.auth.errors.google
        : greska
          ? t.auth.errors.generic
          : undefined;
  const registerHref = next === "/racun" ? "/registracija" : `/registracija?next=${encodeURIComponent(next)}`;
  return (
    <AuthCard
      title={t.auth.login.title}
      subtitle={t.auth.login.subtitle}
      footer={{ text: t.auth.login.noAccount, link: t.auth.login.toRegister, href: registerHref }}
    >
      {googleEnabled && (
        <div className="mb-5 space-y-5">
          <GoogleButton next={next} />
          <Divider />
        </div>
      )}
      <LoginForm next={next} initialError={initialError} />
    </AuthCard>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/prijava">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}
