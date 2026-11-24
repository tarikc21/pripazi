import { t } from "@/i18n";
import {
  getCategories,
  getCities,
  getLatestListings,
  getTopProviders,
  getTrustExample,
} from "@/lib/data";
import { img, photos } from "@/lib/data/mock";
import { siteUrl } from "@/lib/site";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { EmptyState } from "@/components/ui/PageParts";
import { ProviderCard } from "@/components/listings/ProviderCard";
import { SeekingCard } from "@/components/listings/SeekingCard";
import { HeroLight } from "@/components/home/HeroLight";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { TrustSection } from "@/components/home/TrustSection";
import { ListingTabs } from "@/components/home/ListingTabs";
import { CityLinks, Faq, FinalCta } from "@/components/home/Extras";

export default async function HomePage() {
  const [categories, cities, seeking, providers, trust] = await Promise.all([
    getCategories(),
    getCities(),
    getLatestListings({ type: "trazim", limit: 3 }),
    getTopProviders(4),
    getTrustExample(),
  ]);
  const h = t.home;

  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: t.meta.siteName,
    url: siteUrl,
    inLanguage: "bs",
    description: t.meta.description,
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: h.faq.items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <HeroLight
        photos={{
          house: img(photos.house1, 1000),
          elder: img(photos.elder1, 700),
          dog: img(photos.dog3, 500),
        }}
        featured={{
          name: trust.profile.fullName,
          city: trust.cityName,
          avatarUrl: trust.profile.avatarUrl,
          ratingAvg: trust.profile.ratingAvg,
          ratingCount: trust.profile.ratingCount,
        }}
      />

      {/* Kategorije */}
      <Section tone="soft" labelledBy="kategorije">
        <SectionHeader id="kategorije" title={h.categories.title} subtitle={h.categories.subtitle} />
        <CategoryTiles
          categories={categories}
          images={{
            "cuvanje-kuce": img(photos.heroHouse, 700),
            "briga-o-roditeljima": img(photos.elder2, 700),
            ljubimci: img(photos.dog1, 700),
            ostalo: img(photos.tools, 700),
          }}
        />
      </Section>

      {/* Povjerenje */}
      <Section labelledBy="povjerenje">
        <TrustSection {...trust} />
      </Section>

      {/* Oglasi */}
      <Section tone="soft">
        <ListingTabs
          title={h.listings.title}
          tabs={[
            {
              id: "nude",
              label: h.listings.tabOffer,
              href: "/nudim",
              hrefLabel: h.listings.allOffer,
              content: providers.length === 0 ? (
                <EmptyState title={t.lists.offer.empty} text={t.lists.offer.emptyText} cta={t.lists.offer.emptyCta} href="/oglas/novi?tip=trazim" />
              ) : (
                <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                  {providers.map((p) => (
                    <li key={p.profile.id} className="flex w-[78%] shrink-0 snap-start sm:w-auto">
                      <ProviderCard provider={p} />
                    </li>
                  ))}
                </ul>
              ),
            },
            {
              id: "traze",
              label: h.listings.tabSeek,
              href: "/trazim",
              hrefLabel: h.listings.allSeek,
              content: seeking.length === 0 ? (
                <EmptyState title={t.lists.seek.empty} text={t.lists.seek.emptyText} cta={t.lists.seek.emptyCta} href="/oglas/novi?tip=nudim" />
              ) : (
                <ul className="grid gap-5 md:grid-cols-3">
                  {seeking.map((l) => (
                    <li key={l.id} className="flex">
                      <SeekingCard listing={l} />
                    </li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
      </Section>

      {/* Kako radi */}
      <Section id="kako-radi" labelledBy="kako-radi-naslov" className="scroll-mt-20">
        <SectionHeader id="kako-radi-naslov" title={t.howItWorks.title} subtitle={t.howItWorks.subtitle} />
        <ol className="grid gap-8 md:grid-cols-3 md:gap-6">
          {t.howItWorks.steps.map((step, i) => (
            <li key={step.title} className="relative border-t-2 border-primary pt-6">
              <span className="text-sm font-bold text-primary tabular-nums">0{i + 1}</span>
              <h3 className="mt-2 text-xl">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Gradovi */}
      <Section tone="soft" labelledBy="gradovi">
        <SectionHeader id="gradovi" title={h.cities.title} subtitle={h.cities.subtitle} />
        <CityLinks cities={cities} />
      </Section>

      {/* FAQ */}
      <Section labelledBy="faq">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 id="faq" className="text-3xl sm:text-4xl">
            {h.faq.title}
          </h2>
          <Faq />
        </div>
      </Section>

      {/* Završni poziv */}
      <section className="bg-bg px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-[1200px]">
          <FinalCta />
        </div>
      </section>
    </>
  );
}
