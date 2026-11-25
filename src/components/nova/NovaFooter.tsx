import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/i18n";
import { categories } from "@/lib/data/categories";
import { NovaContainer, NovaLogo } from "./NovaParts";

const f = t.nova.footer;

const columns = [
  {
    title: t.footer.services,
    links: categories.map((c) => ({ href: `/${c.slug}`, label: c.name })),
  },
  {
    title: f.listings,
    links: [
      { href: "/nudim", label: t.nova.nav.offers },
      { href: "/trazim", label: t.nova.nav.requests },
      { href: "/oglas/novi", label: t.nova.nav.post },
    ],
  },
  {
    title: f.account,
    links: [
      { href: "/prijava", label: t.nova.nav.login },
      { href: "/registracija", label: f.register },
    ],
  },
];

/**
 * Footer probnog dizajna: tamnoplava podloga, kolone s linkovima na postojeće stranice i veliki
 * ukrasni natpis na dnu (ideja iz 21st.dev „Footer With Newsletter", bez prijave na newsletter jer je nemamo).
 */
export function NovaFooter() {
  const year = 2026;
  return (
    <footer className="nv-dark relative overflow-hidden bg-nv-navy text-nv-on-dark-muted">
      <NovaContainer className="relative pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/nova" aria-label={t.nova.nav.homeLink} className="inline-flex min-h-11 items-center rounded-[10px] text-white">
              <NovaLogo onDark />
            </Link>
            <p className="mt-4 text-base">{t.footer.tagline}</p>
            <p className="mt-2 text-base">{t.footer.noPayments}</p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-lg">{col.title}</h2>
              <ul className="mt-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-11 items-center rounded-[8px] text-base transition-colors hover:text-white hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 py-6 text-base sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.rights(year)}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-nv-secondary" aria-hidden />
              {f.draft}
            </span>
            <Link href="/" className="group inline-flex min-h-11 items-center gap-1.5 rounded-[8px] font-bold text-white underline underline-offset-4 hover:no-underline">
              {f.compare}
              <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </div>
      </NovaContainer>

      {/* Veliki natpis: samo ukras */}
      <p
        aria-hidden
        className="wordmark pointer-events-none text-center text-[clamp(5rem,22vw,19rem)] text-nv-navy-soft select-none"
      >
        pripazi
      </p>
    </footer>
  );
}
