import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { t } from "@/i18n";
import { getAdminCounts, getPendingVerifications, getReviewedVerifications, requireAdmin, type AdminPerson } from "@/lib/admin";
import { cityName } from "@/lib/data/cities";
import { countryNames, formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ReviewCard } from "@/components/admin/ReviewCard";

const V = t.admin.verification;

export const metadata: Metadata = {
  title: `${t.admin.nav.verification} · ${t.admin.metaTitle}`,
  robots: { index: false, follow: false },
};

function locationOf(p: AdminPerson): string {
  return p.country === "BA" ? cityName(p.city) || countryNames.BA : (countryNames[p.country] ?? p.country);
}

async function AdminVerification() {
  await requireAdmin("/admin/verifikacija");
  const [counts, pending, reviewed] = await Promise.all([getAdminCounts(), getPendingVerifications(), getReviewedVerifications()]);

  return (
    <>
      <AdminHeader active="verifikacija" counts={counts} />
      <Container className="max-w-[960px] py-8 sm:py-10">
        <section aria-labelledby="na-cekanju">
          <h2 id="na-cekanju" className="text-xl">
            {V.pendingTitle} <span className="text-muted tabular-nums">({pending.length})</span>
          </h2>
          {pending.length > 0 ? (
            <ul className="mt-4 space-y-5">
              {pending.map((r) => (
                <ReviewCard key={r.id} request={r} location={locationOf(r.person)} />
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-card border border-dashed border-border bg-surface p-6 text-muted">{V.emptyPending}</p>
          )}
        </section>

        <section aria-labelledby="pregledani" className="mt-12">
          <h2 id="pregledani" className="text-xl">
            {V.reviewedTitle}
          </h2>
          {reviewed.length > 0 ? (
            <ul className="mt-4 divide-y divide-border rounded-card border border-border bg-surface">
              {reviewed.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
                  <Link href={`/profil/${r.person.id}`} className="font-semibold hover:text-primary">
                    {r.person.fullName}
                  </Link>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      r.status === "odobreno" ? "bg-verified-bg text-verified" : "bg-danger/10 text-danger",
                    )}
                  >
                    {V.status[r.status]}
                  </span>
                  {r.reviewedAt && <span className="text-sm text-muted">{formatDate(r.reviewedAt)}</span>}
                  {r.note && <p className="w-full text-sm text-muted">{r.note}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-card border border-dashed border-border bg-surface p-6 text-muted">{V.emptyReviewed}</p>
          )}
        </section>
      </Container>
    </>
  );
}

export default function AdminVerificationPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminVerification />
    </Suspense>
  );
}
