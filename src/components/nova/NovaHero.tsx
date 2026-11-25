import Image from "next/image";
import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { t } from "@/i18n";
import { NovaSearch } from "./NovaSearch";

const h = t.nova.hero;

interface Option {
  value: string;
  label: string;
}

/**
 * Hero „Trust & Authority": misija i pretraga u sredini, fotografija koja se maskom stapa s pozadinom
 * i završna izjava o povjerenju. Prilagođeno iz 21st.dev komponente „Real Estate Search Hero"
 * (felipemenezes098/hero-09): umjesto motion/react i react-wrap-balancer koristi CSS animaciju
 * (gasi se uz prefers-reduced-motion) i text-wrap: balance, a <img> je zamijenjen s next/image.
 */
export function NovaHero({
  services,
  cities,
  image,
  stats,
}: {
  services: Option[];
  cities: Option[];
  image: string;
  stats: ReactNode;
}) {
  return (
    <section aria-labelledby="nova-naslov" className="relative isolate overflow-hidden bg-linear-to-b from-nv-bg from-60% to-white">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col px-4 pt-[clamp(1.25rem,4svh,3.5rem)] sm:px-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <p className="inline-flex animate-nv-rise items-center gap-2 rounded-full border border-nv-border bg-white px-4 py-1.5 text-base font-bold text-nv-heading shadow-nv-soft">
            <span className="size-2 rounded-full bg-nv-accent" aria-hidden />
            {h.eyebrow}
          </p>
          <h1
            id="nova-naslov"
            className="mt-4 animate-nv-rise text-[clamp(2.35rem,min(4.6vw,8.4svh),4rem)] leading-[1.06] [animation-delay:80ms]"
          >
            {/* Druga linija je blok tek od sm naviše; skriveni <br> bi čitaču ekrana spojio „glava,i" */}
            {h.title} <span className="text-nv-primary sm:block">{h.titleLine2}</span>
          </h1>
          <p className="mt-4 max-w-[44rem] animate-nv-rise text-lg text-nv-text [animation-delay:160ms] sm:text-xl">{h.text}</p>

          <NovaSearch services={services} cities={cities} className="mt-6 animate-nv-rise [animation-delay:240ms]" />

          <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-base text-nv-heading">
            {h.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <CircleCheck className="size-5 text-nv-accent" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Fotografija se s gornje, donje i bočnih strana gubi u pozadinu (maske iz originalne komponente) */}
        <div className="relative mx-auto mt-2 w-full max-w-5xl animate-nv-rise [animation-delay:320ms]">
          <div className="relative aspect-[16/8] w-full overflow-hidden mask-x-from-80% mask-x-to-100% mask-t-from-45% mask-t-to-100% mask-b-from-55% mask-b-to-100% mask-radial-[95%_85%] mask-radial-from-60% mask-radial-to-100% mask-radial-at-center sm:aspect-[16/7]">
            <Image
              src={image}
              alt={h.imageAlt}
              fill
              loading="eager"
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="object-cover object-[50%_40%]"
            />
          </div>
        </div>

        {/* Završna izjava (split closing statement iz originala) */}
        <div className="relative -mt-4 grid items-end gap-4 sm:-mt-10 lg:grid-cols-2 lg:gap-12">
          <h2 className="text-[clamp(1.9rem,3.2vw,2.6rem)] leading-[1.12]">
            {h.bottomTitle}
            <br />
            <span className="text-nv-primary">{h.bottomTitleLine2}</span>
          </h2>
          <p className="max-w-md text-lg text-nv-text lg:justify-self-end">{h.bottomText}</p>
        </div>

        <div className="pt-10 pb-4 sm:pb-6">{stats}</div>
      </div>
    </section>
  );
}
