import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import type { AdminCounts } from "@/lib/admin";
import { Container } from "@/components/ui/Layout";

const A = t.admin;

export type AdminTab = "pregled" | "verifikacija" | "kontakt";

/** Zaglavlje admin panela s karticama i brojem stvari koje čekaju. */
export function AdminHeader({ active, counts }: { active: AdminTab; counts: AdminCounts }) {
  const tabs: { key: AdminTab; href: string; label: string; count: number }[] = [
    { key: "pregled", href: "/admin", label: A.nav.overview, count: 0 },
    { key: "verifikacija", href: "/admin/verifikacija", label: A.nav.verification, count: counts.pendingVerifications },
    { key: "kontakt", href: "/admin/kontakt", label: A.nav.contact, count: counts.unhandledContact },
  ];
  return (
    <div className="border-b border-border bg-surface">
      <Container className="pt-8">
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <ShieldCheck className="size-4 text-primary" aria-hidden />
          {A.eyebrow}
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl">{A.title}</h1>
        <nav aria-label={A.title} className="-mb-px mt-6 flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={active === tab.key ? "page" : undefined}
              className={cn(
                "inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors",
                active === tab.key ? "border-primary text-primary" : "border-transparent text-muted hover:text-text",
              )}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-text tabular-nums">{tab.count}</span>
              )}
            </Link>
          ))}
        </nav>
      </Container>
    </div>
  );
}
