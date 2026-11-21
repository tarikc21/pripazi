"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { Rating, VerifiedBadge } from "@/components/ui/Badges";

export interface HeroExample {
  image: string;
  category: string;
  city: string;
  name: string;
  rating: number;
  reviews: number;
}

/** Lebdeća kartica primjera oglasa u heru, mijenja se svakih 5 s (PLAN.md 3.4) */
export function HeroCard({ examples }: { examples: HeroExample[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % examples.length), 5000);
    return () => window.clearInterval(id);
  }, [examples.length]);

  return (
    <div className="relative w-full max-w-[320px] rounded-card bg-surface p-3 text-text shadow-float">
      <div className="grid">
        {examples.map((ex, i) => (
          <div
            key={ex.name}
            aria-hidden={i !== index}
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-bg-soft [@media(max-height:760px)]:aspect-[16/9]">
              <Image src={ex.image} alt="" fill sizes="300px" className="object-cover" preload={i === 0} />
              <span className="absolute top-2 left-2 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-muted">
                {t.hero.exampleLabel}
              </span>
            </div>
            <div className="space-y-2 px-1 pt-3 pb-1">
              <p className="text-base font-bold">{ex.category}</p>
              <p className="flex items-center gap-1 text-sm text-muted">
                <MapPin className="size-3.5" aria-hidden />
                {ex.city} · {ex.name}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Rating value={ex.rating} count={ex.reviews} />
                <VerifiedBadge />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-center gap-1.5" aria-hidden>
        {examples.map((ex, i) => (
          <span
            key={ex.name}
            className={cn("h-1.5 rounded-full transition-all duration-500", i === index ? "w-5 bg-primary" : "w-1.5 bg-border")}
          />
        ))}
      </div>
    </div>
  );
}
