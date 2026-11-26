import type { Metadata } from "next";
import {
  Flag,
  Handshake,
  HeartHandshake,
  KeyRound,
  LifeBuoy,
  PawPrint,
  TriangleAlert,
  UserSearch,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { t } from "@/i18n";
import type { TipIcon } from "@/i18n/bs-info";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Layout";
import { ButtonLink } from "@/components/ui/Button";
import { Bullets, InfoHeader } from "@/components/info/InfoParts";

const S = t.info.safety;

const icons: Record<TipIcon, LucideIcon> = {
  search: UserSearch,
  meet: Handshake,
  money: Wallet,
  key: KeyRound,
  parents: HeartHandshake,
  pets: PawPrint,
  warning: TriangleAlert,
};

export const metadata: Metadata = {
  title: S.metaTitle,
  description: S.metaDescription,
  alternates: { canonical: "/savjeti-za-sigurnost" },
};

export default function SafetyPage() {
  return (
    <>
      <InfoHeader title={S.title} subtitle={S.subtitle}>
        <nav aria-label={t.info.toc} className="mt-6 flex flex-wrap gap-2">
          {S.groups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex min-h-10 items-center rounded-full border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </InfoHeader>

      <Container className="py-10 sm:py-14">
        <div className="grid gap-5 md:grid-cols-2">
          {S.groups.map((g) => {
            const Icon = icons[g.icon];
            const warning = g.icon === "warning";
            return (
              <section
                key={g.id}
                id={g.id}
                aria-labelledby={`${g.id}-naslov`}
                className={cn(
                  "scroll-mt-24 rounded-card p-6 sm:p-7",
                  warning ? "border border-accent/40 bg-accent/[0.07] md:col-span-2" : "bg-surface shadow-card",
                )}
              >
                <h2 id={`${g.id}-naslov`} className="flex items-center gap-3 text-xl">
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full",
                      warning ? "bg-accent/15 text-accent" : "bg-bg-soft text-primary",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {g.title}
                </h2>
                {g.intro && <p className="mt-4 font-semibold">{g.intro}</p>}
                <Bullets items={g.tips} className="mt-4" tone={warning ? "warning" : "default"} />
              </section>
            );
          })}
        </div>

        <section aria-labelledby="pomoc" className="mt-8 rounded-[24px] bg-primary-deep p-6 text-on-dark sm:p-10">
          <h2 id="pomoc" className="flex items-center gap-3 text-2xl sm:text-3xl">
            <LifeBuoy className="size-7 shrink-0 text-accent" aria-hidden />
            {S.help.title}
          </h2>
          <Bullets items={S.help.tips} className="mt-5 max-w-2xl text-on-dark-muted" tone="dark" />
          <ButtonLink href="/kontakt?tema=prijava" variant="light" className="mt-7" icon={<Flag className="size-4" />}>
            {S.help.cta}
          </ButtonLink>
        </section>
      </Container>
    </>
  );
}
