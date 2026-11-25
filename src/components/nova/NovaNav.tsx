import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { t } from "@/i18n";
import { NovaLogo } from "./NovaParts";
import { NovaAccount, NovaLoginLink } from "./NovaAccount";
import { NovaMenu, type NovaNavLink } from "./NovaMenu";

const n = t.nova.nav;

/** Najviše četiri linka (anti-pattern skilla: „Complex navigation"). */
const links: NovaNavLink[] = [
  { href: "/nudim", label: n.offers },
  { href: "/trazim", label: n.requests },
  { href: "#kako-radi", label: n.how },
  { href: "#sigurnost", label: n.safety },
];

const linkClass =
  "inline-flex h-11 items-center rounded-[10px] px-4 text-base text-nv-heading transition-colors hover:bg-nv-bg";

/** Meni probnog dizajna: ljepljiv, bijel, s jasnim fokusom i ciljevima dodira ≥ 44 px. */
export function NovaNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-nv-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:gap-8">
        <Link href="/nova" aria-label={n.homeLink} className="inline-flex min-h-11 shrink-0 items-center rounded-[10px] text-nv-primary-strong">
          <NovaLogo />
        </Link>

        <nav aria-label={n.label} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                {l.href.startsWith("#") ? (
                  <a href={l.href} className={linkClass}>
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Suspense fallback={<NovaLoginLink />}>
            <NovaAccount />
          </Suspense>
          <Link
            href="/oglas/novi"
            className="hidden h-12 items-center gap-2 rounded-[10px] bg-nv-primary-strong px-5 text-base font-bold text-white shadow-nv-soft transition-colors hover:bg-nv-heading lg:inline-flex"
          >
            <Plus className="size-5" aria-hidden />
            {n.post}
          </Link>
          <NovaMenu links={links} />
        </div>
      </div>
    </header>
  );
}
