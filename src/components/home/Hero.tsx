import Image from "next/image";
import { Search } from "lucide-react";
import { t } from "@/i18n";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Layout";
import { HeroCard, type HeroExample } from "./HeroCard";

/** Hero sekcija početne (PLAN.md 3.4) */
export function Hero({ image, examples }: { image: string; examples: HeroExample[] }) {
  return (
    <section className="relative isolate flex min-h-[85svh] flex-col overflow-hidden bg-primary-deep text-on-dark md:min-h-[100svh]">
      <Image src={image} alt="" fill preload sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-[image:var(--hero-overlay)]" aria-hidden />

      <Container className="flex flex-1 items-center pt-20 pb-4 sm:pt-24">
        <div className="grid w-full items-center gap-10 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl animate-float-in">
            <h1 className="text-[36px] leading-[1.08] tracking-[-0.03em] sm:text-[clamp(36px,min(5vw,7.5svh),56px)]">
              {t.hero.titleLine1}
              <br />
              {t.hero.titleLine2}
            </h1>
            <p className="mt-4 max-w-md sm:mt-5 text-lg leading-relaxed text-on-dark-muted sm:text-xl">{t.hero.subtitle}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/nudim" variant="light" size="lg" leadingIcon={<Search className="size-4" />}>
                {t.hero.findService}
              </ButtonLink>
              <ButtonLink href="/oglas/novi?tip=nudim" variant="outline-light" size="lg">
                {t.hero.offerService}
              </ButtonLink>
            </div>
          </div>
          <div className="hidden animate-float-in [animation-delay:200ms] md:block">
            <HeroCard examples={examples} />
          </div>
        </div>
      </Container>

      {/* Natpis se ravna i po širini i po visini ekrana, da cijeli hero stane na prvi ekran i na niskim laptopima */}
      {/* Donji dio fotografije prelazi u punu tamnozelenu, da se hero mirno spoji s trakom ispod */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-gradient-to-b from-transparent to-primary-deep" />

      <div aria-hidden className="pointer-events-none select-none">
        <p className="wordmark animate-float-in pb-[0.25em] text-center text-[clamp(56px,min(19.5vw,33svh),440px)] leading-[0.9] text-on-dark [animation-delay:120ms]">
          pripazi<span className="text-accent">.ba</span>
        </p>
      </div>
    </section>
  );
}
