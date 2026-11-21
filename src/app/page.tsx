import Image from "next/image";
import { ArrowRight, Check, MessageCircle, Search, Star } from "lucide-react";
import { t } from "@/i18n";
import {
  getCategories,
  getCities,
  getHeroExamples,
  getLatestListings,
  getTopProviders,
} from "@/lib/data";
import { img, photos } from "@/lib/data/mock";
import { siteUrl } from "@/lib/site";
import { Hero } from "@/components/home/Hero";
import { SearchBar } from "@/components/home/SearchBar";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeader } from "@/components/ui/Layout";
import { CategoryCard } from "@/components/listings/CategoryCard";
import { ProviderCard } from "@/components/listings/ProviderCard";
import { SeekingCard } from "@/components/listings/SeekingCard";

const stepIcons = [Search, MessageCircle, Star];

export default async function HomePage() {
  const [categories, cities, latest, providers, heroExamples] = await Promise.all([
    getCategories(),
    getCities(),
    getLatestListings({ type: "trazim", limit: 3 }),
    getTopProviders(4),
    getHeroExamples(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: t.meta.siteName,
    url: siteUrl,
    inLanguage: "bs",
    description: t.meta.description,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero image={img(photos.heroHouse, 2000)} examples={heroExamples} />

      {/* Pretraga */}
      {/* Pretraga u prelazu: tamnozelena iz hera postepeno prelazi u svijetlozelenu */}
      <div className="bg-[image:var(--hero-fade)] pt-12 pb-4 sm:pt-20 sm:pb-6">
        <Container>
          <SearchBar categories={categories} cities={cities} />
        </Container>
      </div>

      {/* Kategorije */}
      <Section tone="soft" labelledBy="kategorije" className="pt-14 sm:pt-20">
        <SectionHeader id="kategorije" title={t.categories.title} subtitle={t.categories.subtitle} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <CategoryCard category={c} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Dijaspora */}
      <Section labelledBy="dijaspora">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface shadow-card">
            <Image
              src={img(photos.elder1, 1200)}
              alt="Stariji par u šetnji kroz vrt"
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">{t.diaspora.eyebrow}</p>
            <h2 id="dijaspora" className="mt-2 text-2xl leading-tight sm:text-4xl">
              {t.diaspora.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{t.diaspora.text}</p>
            <ul className="mt-6 space-y-3">
              {t.diaspora.points.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <span className="text-text">{p}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/nudim" className="mt-8" icon={<ArrowRight className="size-4" />}>
              {t.diaspora.cta}
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* Najbolje ocijenjeni */}
      <Section tone="soft" labelledBy="najbolji">
        <SectionHeader
          id="najbolji"
          title={t.topProviders.title}
          subtitle={t.topProviders.subtitle}
          action={
            <ButtonLink href="/nudim" variant="secondary">
              {t.topProviders.all}
            </ButtonLink>
          }
        />
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {providers.map((p) => (
            <li key={p.profile.id} className="flex w-[78%] shrink-0 snap-start sm:w-auto">
              <ProviderCard provider={p} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Najnoviji oglasi */}
      <Section labelledBy="najnoviji">
        <SectionHeader
          id="najnoviji"
          title={t.latest.title}
          subtitle={t.latest.subtitle}
          action={
            <ButtonLink href="/trazim" variant="secondary">
              {t.latest.all}
            </ButtonLink>
          }
        />
        <ul className="grid gap-5 md:grid-cols-3">
          {latest.map((l) => (
            <li key={l.id} className="flex">
              <SeekingCard listing={l} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Kako radi */}
      <Section tone="soft" id="kako-radi" labelledBy="kako-radi-naslov" className="scroll-mt-20">
        <SectionHeader id="kako-radi-naslov" title={t.howItWorks.title} subtitle={t.howItWorks.subtitle} />
        <ol className="grid gap-5 md:grid-cols-3">
          {t.howItWorks.steps.map((step, i) => {
            const Icon = stepIcons[i];
            return (
              <li key={step.title} className="rounded-card border border-border bg-surface p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-bg-soft text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-4xl font-extrabold tracking-tight text-border tabular-nums">{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <ButtonLink href="/oglas/novi" size="lg">
            {t.nav.postListing}
          </ButtonLink>
          <ButtonLink href="/savjeti-za-sigurnost" variant="secondary" size="lg">
            {t.footer.safety}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
