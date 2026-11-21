import Link from "next/link";
import { Plus } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: t.nav.home },
  { href: "/trazim", label: t.nav.seeking },
  { href: "/nudim", label: t.nav.offering },
  { href: "/#kako-radi", label: t.nav.howItWorks },
];

function isActive(href: string, pathname: string | null) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname.startsWith(href);
}

/** Glavni meni. `pathname` je null dok adresa nije poznata (statički dio stranice), tada nijedan link nije označen. */
export function Header({ pathname }: { pathname: string | null }) {
  return (
    <header className="sticky inset-x-0 top-0 z-40 border-b border-border bg-surface/95 text-text backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-6 px-4 sm:h-20 sm:px-6">
        <Link href="/" aria-label={t.nav.homeLink} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label={t.nav.mainMenu} className="hidden md:block">
          <ul className="flex items-center gap-1 text-sm font-medium">
            {links.map((l) => {
              const active = isActive(l.href, pathname);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-full px-4 transition-colors",
                      active ? "bg-bg-soft text-primary" : "hover:text-primary",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/oglas/novi"
            className="hidden h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            <Plus className="size-4" aria-hidden />
            {t.nav.postListing}
          </Link>
          <Link
            href="/prijava"
            className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
          >
            {t.nav.login}
          </Link>
        </div>
      </div>
    </header>
  );
}
