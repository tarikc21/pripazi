import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Ban, Gauge, Gift, Lock, Plus, Search, Star, type LucideIcon } from "lucide-react";
import { t } from "@/i18n";
import type { TrustIcon } from "@/i18n/bs-info";
import { categories } from "@/lib/data/categories";
import { Container } from "@/components/ui/Layout";
import { ButtonLink } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { InfoHeader } from "@/components/info/InfoParts";

const A = t.info.about;

const trustIcons: Record<TrustIcon, LucideIcon> = {
  reviews: Star,
  score: Gauge,
  badge: BadgeCheck,
  privacy: Lock,
};

export const metadata: Metadata = {
  title: A.metaTitle,
  description: A.metaDescription,
  alternates: { canonical: "/o-nama" },
};

export default function AboutPage() {
  return (
    <>
      <InfoHeader title={A.title} subtitle={A.subtitle} />

      <Container className="py-12 sm:py-16">
        <section aria-labelledby="zasto" className="grid gap-5 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <h2 id="zasto" className="text-2xl leading-tight sm:text-4xl">
            {A.why.title}
          </h2>
          <div className="space-y-4 text-lg leading-relaxed">
            {A.why.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section aria-labelledby="usluge" className="mt-16 sm:mt-24">
          <h2 id="usluge" className="text-2xl sm:text-4xl">
            {A.services.title}
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">{A.services.text}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  className="group flex h-full flex-col rounded-card bg-surface p-5 shadow-card transition-shadow hover:shadow-float"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-bg-soft text-primary">
                    <CategoryIcon name={c.icon} className="size-5" />
                  </span>
                  <span className="mt-4 font-semibold group-hover:text-primary">{c.name}</span>
                  <span className="mt-1 text-sm leading-relaxed text-muted">{c.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="povjerenje" className="mt-16 sm:mt-24">
          <h2 id="povjerenje" className="text-2xl sm:text-4xl">
            {A.trust.title}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {A.trust.items.map((item) => {
              const Icon = trustIcons[item.icon];
              return (
                <li key={item.title} className="flex gap-4 rounded-card bg-surface p-5 shadow-card sm:p-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-verified-bg text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-16 grid gap-4 sm:mt-24 lg:grid-cols-[1.5fr_1fr]">
          <section aria-labelledby="nije" className="rounded-card border border-border bg-surface p-6 sm:p-8">
            <h2 id="nije" className="text-xl sm:text-2xl">
              {A.not.title}
            </h2>
            <ul className="mt-5 space-y-3">
              {A.not.items.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <Ban className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="besplatno" className="rounded-card bg-bg-soft p-6 sm:p-8">
            <span className="grid size-11 place-items-center rounded-full bg-surface text-primary">
              <Gift className="size-5" aria-hidden />
            </span>
            <h2 id="besplatno" className="mt-4 text-xl sm:text-2xl">
              {A.free.title}
            </h2>
            <p className="mt-2 leading-relaxed text-muted">{A.free.text}</p>
          </section>
        </div>

        <section
          aria-labelledby="kreni"
          className="mt-16 rounded-[24px] bg-primary-deep px-6 py-10 text-on-dark sm:mt-24 sm:px-12 sm:py-12"
        >
          <h2 id="kreni" className="text-2xl leading-tight sm:text-4xl">
            {A.cta.title}
          </h2>
          <p className="mt-3 max-w-xl text-lg text-on-dark-muted">{A.cta.text}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/nudim" variant="light" size="lg" icon={<Search className="size-4" />}>
              {A.cta.find}
            </ButtonLink>
            <ButtonLink href="/oglas/novi" variant="outline-light" size="lg" icon={<Plus className="size-4" />}>
              {A.cta.post}
            </ButtonLink>
          </div>
        </section>
      </Container>
    </>
  );
}
