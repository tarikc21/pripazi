"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";

const links = [
  { href: "/trazim", label: t.nav.seeking },
  { href: "/nudim", label: t.nav.offering },
  { href: "/#kako-radi", label: t.nav.howItWorks },
];

export function Header() {
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = overHero && !scrolled;

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-40 transition-colors duration-300",
        overHero ? "fixed" : "sticky",
        transparent ? "bg-transparent text-on-dark" : "border-b border-border bg-surface/95 text-text backdrop-blur-sm",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-6 px-4 sm:h-20 sm:px-6">
        <Link href="/" aria-label={t.nav.homeLink} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label={t.nav.mainMenu} className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "transition-opacity hover:opacity-70",
                    !transparent && pathname.startsWith(l.href) && l.href !== "/#kako-radi" && "text-primary",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/oglas/novi"
            className={cn(
              "hidden h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors sm:inline-flex",
              transparent ? "bg-surface text-text hover:bg-bg-soft" : "bg-primary text-on-primary hover:bg-primary-hover",
            )}
          >
            <Plus className="size-4" aria-hidden />
            {t.nav.postListing}
          </Link>
          <Link
            href="/prijava"
            className={cn(
              "inline-flex h-10 items-center rounded-full border px-5 text-sm font-semibold transition-colors",
              transparent
                ? "border-on-dark/80 hover:bg-on-dark/10"
                : "border-border hover:border-primary hover:text-primary",
            )}
          >
            {t.nav.login}
          </Link>
        </div>
      </div>
    </header>
  );
}
