import type { Metadata } from "next";
import { Suspense } from "react";
import { t } from "@/i18n";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";

const R = t.auth.forgot;

export const metadata: Metadata = {
  title: R.metaTitle,
  robots: { index: false },
};

async function Forgot({ searchParams }: { searchParams: PageProps<"/zaboravljena-lozinka">["searchParams"] }) {
  const sp = await searchParams;
  // Povratak iz isteklog linka (auth/callback)
  const initialError = sp.greska === "link" ? t.auth.errors.resetLinkInvalid : undefined;
  return (
    <AuthCard title={R.title} subtitle={R.subtitle} footer={{ text: "", link: R.back, href: "/prijava" }}>
      <ForgotPasswordForm initialError={initialError} />
    </AuthCard>
  );
}

export default function ForgotPasswordPage({ searchParams }: PageProps<"/zaboravljena-lozinka">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Forgot searchParams={searchParams} />
    </Suspense>
  );
}
