import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BadgeCheck, ChevronLeft, Clock, XCircle } from "lucide-react";
import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { getMyVerification } from "@/lib/verification";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { ButtonLink } from "@/components/ui/Button";
import { VerificationForm } from "@/components/account/VerificationForm";

export const metadata: Metadata = {
  title: t.verification.metaTitle,
  robots: { index: false },
};

const V = t.verification;

function Status({ tone, icon, title, children }: { tone: "ok" | "wait" | "bad"; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div
      role="status"
      className={cn(
        "flex gap-4 rounded-card p-5 sm:p-6",
        tone === "ok" && "bg-verified-bg",
        tone === "wait" && "border border-border bg-surface shadow-card",
        tone === "bad" && "border border-danger/30 bg-danger/5",
      )}
    >
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full",
          tone === "ok" && "bg-surface text-verified",
          tone === "wait" && "bg-bg-soft text-primary",
          tone === "bad" && "bg-surface text-danger",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="text-lg">{title}</h2>
        <div className="mt-1 text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

async function Verification() {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava?next=/racun/verifikacija");
  const { idVerified, latest } = await getMyVerification(user.id);
  const pending = latest?.status === "na_cekanju";
  const rejected = latest?.status === "odbijeno";

  return (
    <div className="hero-bg min-h-[70svh]">
      <Container className="max-w-[860px] py-8 sm:py-12">
        <Link href="/racun" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-primary">
          <ChevronLeft className="size-4" aria-hidden />
          {V.back}
        </Link>
        <h1 className="mt-2 text-3xl sm:text-4xl">{V.title}</h1>
        <p className="mt-2 max-w-2xl text-muted">{V.subtitle}</p>

        <div className="mt-8 space-y-5">
          {idVerified ? (
            <Status tone="ok" icon={<BadgeCheck className="size-6" aria-hidden />} title={V.approved.title}>
              <p>{V.approved.text}</p>
              <ButtonLink href={`/profil/${user.id}`} variant="secondary" className="mt-4">
                {V.approved.cta}
              </ButtonLink>
            </Status>
          ) : pending ? (
            <Status tone="wait" icon={<Clock className="size-5" aria-hidden />} title={V.pending.title}>
              <p className="text-muted">{V.pending.text(formatDate(latest.createdAt))}</p>
            </Status>
          ) : (
            <>
              {rejected && (
                <Status tone="bad" icon={<XCircle className="size-5" aria-hidden />} title={V.rejected.title}>
                  {latest.note && (
                    <p>
                      <span className="font-semibold">{V.rejected.reason}</span> {latest.note}
                    </p>
                  )}
                  <p className="text-muted">{V.rejected.text}</p>
                </Status>
              )}
              <VerificationForm userId={user.id} />
            </>
          )}
        </div>
      </Container>
    </div>
  );
}

export default function VerificationPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Verification />
    </Suspense>
  );
}
