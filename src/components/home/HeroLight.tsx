import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Search, Star } from "lucide-react";
import { t } from "@/i18n";
import { Container } from "@/components/ui/Layout";
import { Avatar } from "@/components/ui/Avatar";
import { formatRating } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";

export interface FeaturedProvider {
  name: string;
  city: string;
  avatarUrl: string | null;
  ratingAvg: number;
  ratingCount: number;
}

export interface CollagePhotos {
  house: string;
  elder: string;
  dog: string;
}

/**
 * Svijetli hero: lijevo poruka i dvije glavne radnje (tražim / nudim), desno kolaž
 * s tri prave situacije i malim karticama koje pokazuju povjerenje.
 */
export function HeroLight({ photos, featured }: { photos: CollagePhotos; featured: FeaturedProvider }) {
  const h = t.home;
  return (
    <section className="hero-bg overflow-x-clip pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-[clamp(24px,5svh,80px)]">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="relative z-10 animate-float-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted sm:text-sm">
              <span className="size-2 rounded-full bg-accent" aria-hidden />
              {h.eyebrow}
            </p>
            <h1 className="mt-5 text-[40px] leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[clamp(44px,min(4.6vw,8.5svh),68px)]">
              {h.titleStart} <span className="text-primary">{h.titleHighlight}</span>
              <br className="hidden sm:block" /> {h.titleEnd}
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted sm:text-xl">{h.subtitle}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/nudim" size="lg" icon={<Search className="size-4" />}>
                {h.findHelp}
              </ButtonLink>
              <ButtonLink href="/oglas/novi?tip=nudim" variant="secondary" size="lg">
                {h.offerService}
              </ButtonLink>
            </div>
            <Link
              href="/oglas/novi?tip=trazim"
              className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {h.postRequest}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {h.facts.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <Collage photos={photos} featured={featured} />
        </div>
      </Container>
    </section>
  );
}

function Collage({ photos, featured }: { photos: CollagePhotos; featured: FeaturedProvider }) {
  const c = t.home.collage;
  return (
    <div className="relative mx-auto h-[360px] w-full max-w-[560px] animate-float-in [animation-delay:150ms] sm:h-[480px] lg:h-[clamp(420px,72svh,540px)]">
      {/* Mirna podloga iza fotografija */}
      <div className="absolute inset-y-[6%] right-0 left-[8%] rounded-[32px] bg-verified-bg" aria-hidden />

      <div className="absolute top-0 right-[4%] h-[64%] w-[72%] overflow-hidden rounded-[28px] shadow-float">
        <Image src={photos.house} alt={c.houseAlt} fill preload sizes="(min-width: 1024px) 400px, 70vw" className="object-cover" />
      </div>
      <div className="absolute bottom-[4%] left-0 h-[44%] w-[48%] overflow-hidden rounded-[24px] border-[5px] border-bg shadow-float">
        <Image src={photos.elder} alt={c.elderAlt} fill sizes="(min-width: 1024px) 270px, 45vw" className="object-cover" />
      </div>
      <div className="absolute right-0 bottom-0 h-[30%] w-[34%] overflow-hidden rounded-[24px] border-[5px] border-bg shadow-float">
        <Image src={photos.dog} alt={c.dogAlt} fill sizes="(min-width: 1024px) 190px, 32vw" className="object-cover" />
      </div>

      {/* Kartice */}
      <span className="absolute top-[8%] left-0 inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold text-verified shadow-float sm:text-sm">
        <BadgeCheck className="size-4" aria-hidden />
        {c.verified}
      </span>

      <span className="absolute top-[40%] left-[4%] inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold shadow-float sm:left-[10%] sm:text-sm">
        <Star className="size-4 fill-star text-star" aria-hidden />
        {formatRating(featured.ratingAvg)}
        <span className="font-medium text-muted">({featured.ratingCount})</span>
      </span>

      <figure className="absolute right-[2%] bottom-[34%] w-[62%] max-w-[270px] rounded-2xl bg-surface p-3 shadow-float sm:p-4">
        <figcaption className="flex items-center gap-2">
          <Avatar name={featured.name} src={featured.avatarUrl} size={28} />
          <span className="text-xs font-semibold sm:text-sm">
            {featured.name} · {featured.city}
          </span>
        </figcaption>
        <blockquote className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{c.message}</blockquote>
      </figure>
    </div>
  );
}
