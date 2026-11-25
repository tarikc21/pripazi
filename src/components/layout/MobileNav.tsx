import Link from "next/link";
import { House, MessageCircle, Plus, Search, UserRound } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";

const items = [
  { href: "/", label: t.nav.home, Icon: House },
  { href: "/nudim", label: t.nav.search, Icon: Search },
  { href: "/oglas/novi", label: t.nav.post, Icon: Plus, primary: true },
  { href: "/poruke", label: t.nav.messages, Icon: MessageCircle },
  { href: "/racun", label: t.nav.profile, Icon: UserRound },
];

/** Donja navigacija na mobitelu (PLAN.md 3.5) */
export function MobileNav({ pathname }: { pathname: string | null }) {
  return (
    <>
      {/* Prostor ispod sadržaja da fiksni meni ne prekrije dno stranice (ranije pb-[68px] na body) */}
      <div aria-hidden className="h-[68px] shrink-0 md:hidden" />
      <nav
        aria-label={t.nav.mainMenu}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid h-[68px] grid-cols-5">
          {items.map(({ href, label, Icon, primary }) => {
            const active = !!pathname && (href === "/" ? pathname === "/" : pathname.startsWith(href));
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium",
                    active ? "font-semibold text-primary" : "text-muted",
                  )}
                >
                  {primary ? (
                    <span className="grid size-9 place-items-center rounded-full bg-primary text-on-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                  ) : (
                    <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active && "bg-primary-tint")}>
                      <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                    </span>
                  )}
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
