import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, ChevronRight, Mail, type LucideIcon } from "lucide-react";
import { t } from "@/i18n";
import { getAdminCounts, requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { PageSkeleton } from "@/components/ui/PageParts";
import { AdminHeader } from "@/components/admin/AdminHeader";

const A = t.admin;

export const metadata: Metadata = {
  title: A.metaTitle,
  robots: { index: false, follow: false },
};

function OverviewCard({ href, Icon, title, text, waiting }: { href: string; Icon: LucideIcon; title: string; text: string; waiting: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-card bg-surface p-5 shadow-card transition-shadow hover:shadow-float sm:p-6",
        waiting && "ring-2 ring-accent/60",
      )}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-bg-soft text-primary">
        <Icon className="size-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold group-hover:text-primary">{title}</span>
        <span className={cn("mt-0.5 block text-sm", waiting ? "font-semibold text-text" : "text-muted")}>{text}</span>
      </span>
      <ChevronRight className="size-5 text-muted" aria-hidden />
    </Link>
  );
}

async function Overview() {
  await requireAdmin("/admin");
  const counts = await getAdminCounts();
  return (
    <>
      <AdminHeader active="pregled" counts={counts} />
      <Container className="py-8 sm:py-10">
        <div className="grid gap-4 sm:grid-cols-2">
          <OverviewCard
            href="/admin/verifikacija"
            Icon={BadgeCheck}
            title={A.nav.verification}
            text={A.overview.verificationText(counts.pendingVerifications)}
            waiting={counts.pendingVerifications > 0}
          />
          <OverviewCard
            href="/admin/kontakt"
            Icon={Mail}
            title={A.nav.contact}
            text={A.overview.contactText(counts.unhandledContact)}
            waiting={counts.unhandledContact > 0}
          />
        </div>
      </Container>
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}
