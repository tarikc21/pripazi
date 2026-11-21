import Link from "next/link";
import { ArrowRight, HandHeart, Search } from "lucide-react";
import { t } from "@/i18n";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** Dva ulaza u stranicu: ko traži i ko nudi pomoć. */
export function TwoSides() {
  const s = t.home2.sides;
  const items = [
    { ...s.seek, Icon: Search, href: "/oglas/novi?tip=trazim", browseHref: "/nudim", dark: true },
    { ...s.offer, Icon: HandHeart, href: "/oglas/novi?tip=nudim", browseHref: "/trazim", dark: false },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-5">
      {items.map(({ title, text, cta, browse, Icon, href, browseHref, dark }) => (
        <div
          key={title}
          className={cn(
            "flex flex-col gap-6 rounded-[24px] p-7 sm:p-9",
            dark ? "bg-primary-deep text-on-dark" : "border border-border bg-surface text-text shadow-card",
          )}
        >
          <span
            className={cn(
              "grid size-12 place-items-center rounded-full",
              dark ? "bg-on-dark/10 text-on-dark" : "bg-bg-soft text-primary",
            )}
          >
            <Icon className="size-6" strokeWidth={1.75} aria-hidden />
          </span>
          <div>
            <h3 className="text-2xl sm:text-3xl">{title}</h3>
            <p className={cn("mt-2 max-w-sm text-base leading-relaxed", dark ? "text-on-dark-muted" : "text-muted")}>{text}</p>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink href={href} variant={dark ? "light" : "primary"}>
              {cta}
            </ButtonLink>
            <Link
              href={browseHref}
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-semibold hover:underline",
                dark ? "text-on-dark" : "text-primary",
              )}
            >
              {browse}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
