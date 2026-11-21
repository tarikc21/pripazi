import Link from "next/link";
import { ChevronRight, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "./Layout";
import { ButtonLink } from "./Button";

export interface Crumb {
  name: string;
  href?: string;
}

/** Breadcrumbs (vizuelno + BreadcrumbList JSON-LD za Google). */
export function Breadcrumbs({ items, siteUrl }: { items: Crumb[]; siteUrl: string }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: new URL(c.href, siteUrl).toString() } : {}),
    })),
  };
  return (
    <nav aria-label="Putanja" className="text-sm text-muted">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.name} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 text-border" aria-hidden />}
            {c.href ? (
              <Link href={c.href} className="hover:text-primary">
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-text">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Zaglavlje podstranice: blaga zelena pozadina, naslov i podnaslov. */
export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  children,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="hero-bg border-b border-border">
      <Container className="pt-8 pb-10 sm:pt-10 sm:pb-12">
        {breadcrumbs}
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-lg text-muted">{subtitle}</p>}
        {children}
      </Container>
    </div>
  );
}

export function EmptyState({ title, text, cta, href }: { title: string; text: string; cta: string; href: string }) {
  return (
    <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-surface px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-bg-soft text-primary">
        <SearchX className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-xl">{title}</h2>
      <p className="mt-2 max-w-sm text-muted">{text}</p>
      <ButtonLink href={href} className="mt-6">
        {cta}
      </ButtonLink>
    </div>
  );
}

export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="h-80 animate-pulse rounded-card border border-border bg-surface" />
      ))}
    </ul>
  );
}

/** Skelet stranice dok se učitava sadržaj koji zavisi od adrese (oglas, profil, grad). */
export function PageSkeleton() {
  return (
    <div aria-hidden>
      <div className="hero-bg border-b border-border">
        <Container className="pt-8 pb-10">
          <div className="h-4 w-48 animate-pulse rounded-full bg-border" />
          <div className="mt-5 h-10 w-full max-w-xl animate-pulse rounded-2xl bg-border" />
          <div className="mt-4 h-5 w-72 animate-pulse rounded-full bg-border" />
        </Container>
      </div>
      <Container className="py-10">
        <div className="h-72 animate-pulse rounded-[24px] bg-bg-soft" />
      </Container>
    </div>
  );
}
