import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { AuthCard, AuthCardSkeleton } from "@/components/auth/AuthCard";
import { NewPasswordForm } from "@/components/auth/AuthForms";

const N = t.auth.newPassword;

export const metadata: Metadata = {
  title: N.metaTitle,
  robots: { index: false },
};

/** Link iz emaila prijavi korisnika (auth/callback), pa ovdje samo upiše novu lozinku. */
async function NewPassword() {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/nova-lozinka");
  return (
    <AuthCard title={N.title} subtitle={N.subtitle} footer={{ text: "", link: t.account.title, href: "/racun" }}>
      <NewPasswordForm email={user.email} />
    </AuthCard>
  );
}

export default function NewPasswordPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <NewPassword />
    </Suspense>
  );
}
