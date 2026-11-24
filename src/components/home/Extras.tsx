import Link from "next/link";
import { LayoutGrid, MapPin, MessageCircle, PencilLine, Plus } from "lucide-react";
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
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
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
    <div className="divide-y divide-border rounded-card border border-border bg-surface">
      {t.home.faq.items.map((item) => (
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

/** Završni poziv na akciju: poruka lijevo, tri brza koraka desno. */
export function FinalCta() {
  const f = t.home.finalCta;
  const icons = [LayoutGrid, PencilLine, MessageCircle];
  return (
    <div className="grid items-center gap-10 rounded-[24px] bg-primary-deep px-6 py-12 text-on-dark sm:px-12 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:px-14">
      <div>
        <h2 className="text-3xl leading-tight sm:text-5xl">{f.title}</h2>
        <p className="mt-4 max-w-md text-lg text-on-dark-muted">{f.text}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/oglas/novi" variant="light" size="lg" icon={<Plus className="size-4" />}>
            {f.primary}
          </ButtonLink>
          <ButtonLink href="/nudim" variant="outline-light" size="lg">
            {f.secondary}
          </ButtonLink>
        </div>
      </div>
      <ol className="space-y-3">
        {f.steps.map((step, i) => {
          const Icon = icons[i];
          return (
            <li key={step.title} className="flex items-center gap-4 rounded-2xl border border-on-dark/10 bg-on-dark/[0.06] p-4 sm:p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-text">
                <Icon className="size-5" strokeWidth={1.9} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="font-semibold">
                  <span className="mr-1.5 text-on-dark-muted tabular-nums">{i + 1}.</span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-sm text-on-dark-muted">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
