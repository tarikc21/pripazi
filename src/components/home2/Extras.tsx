import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import type { City } from "@/lib/types";
import { t } from "@/i18n";
import { ButtonLink } from "@/components/ui/Button";

/** Linkovi na gradove (kasnije vode na SEO stranice /kategorija/grad). */
export function CityLinks({ cities }: { cities: City[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {cities.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/nudim?grad=${c.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
          >
            <MapPin className="size-3.5 text-primary" aria-hidden />
            {c.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Česta pitanja (radi bez JavaScripta, <details>). */
export function Faq() {
  return (
    <div className="divide-y divide-border rounded-[24px] border border-border bg-surface">
      {t.home2.faq.items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="-mt-1 pb-5 text-sm leading-relaxed text-muted sm:text-base">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Završni poziv na akciju. */
export function FinalCta() {
  const f = t.home2.finalCta;
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-primary-deep px-6 py-12 text-on-dark sm:px-14 sm:py-16">
      <div className="relative z-10 max-w-xl">
        <h2 className="text-3xl leading-tight sm:text-5xl">{f.title}</h2>
        <p className="mt-4 text-lg text-on-dark-muted">{f.text}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/oglas/novi" variant="light" size="lg" icon={<Plus className="size-4" />}>
            {f.primary}
          </ButtonLink>
          <ButtonLink href="/nudim" variant="outline-light" size="lg">
            {f.secondary}
          </ButtonLink>
        </div>
      </div>
      <p
        aria-hidden
        className="wordmark pointer-events-none absolute -right-4 -bottom-[0.12em] select-none text-[clamp(80px,12vw,180px)] text-on-dark/10"
      >
        pripazi<span className="text-accent/40">.ba</span>
      </p>
    </div>
  );
}
