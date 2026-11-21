import Link from "next/link";
import { t } from "@/i18n";
import { categories } from "@/lib/data/categories";
import { Container } from "@/components/ui/Layout";
import { Logo } from "./Logo";

const platformLinks = [
  { href: "/o-nama", label: t.footer.about },
  { href: "/savjeti-za-sigurnost", label: t.footer.safety },
  { href: "/pravila", label: t.footer.rules },
  { href: "/privatnost", label: t.footer.privacy },
  { href: "/kontakt", label: t.footer.contact },
];

export function Footer() {
  const year = 2026;
  return (
    <footer className="overflow-hidden bg-primary-deep text-on-dark">
      <Container className="pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-on-dark-muted">{t.footer.tagline}</p>
            <p className="mt-2 text-sm leading-relaxed text-on-dark-muted">{t.footer.noPayments}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold">{t.footer.services}</h2>
            <ul className="mt-4 space-y-2 text-sm text-on-dark-muted">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/nudim?kategorija=${c.slug}`} className="hover:text-on-dark">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold">{t.footer.platform}</h2>
            <ul className="mt-4 space-y-2 text-sm text-on-dark-muted">
              {platformLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-on-dark">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-12 border-t border-on-dark/15 pt-6 text-xs text-on-dark-muted">{t.footer.rights(year)}</p>
      </Container>
      <div aria-hidden className="wordmark -mb-[0.12em] mt-6 select-none text-center text-[clamp(64px,16vw,220px)] text-on-dark/90">
        pripazi
      </div>
    </footer>
  );
}
