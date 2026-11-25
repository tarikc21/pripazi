"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Plus, Star } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import { Flag } from "@/components/ui/Flag";

export interface NovaReview {
  id: string;
  name: string;
  country: string;
  countryName: string;
  rating: number;
  quote: string;
  /** Kome je recenzija ostavljena i za koju uslugu */
  about: string;
  service: string;
}

const r = t.nova.reviews;

/** Mirni tonovi palete umjesto pastela iz originala (ljubičasta je anti-pattern za ovu vrstu proizvoda). */
const TONES = ["bg-nv-tint", "bg-nv-accent-bg", "bg-nv-sand", "bg-nv-muted-bg"] as const;

/** Gdje počinje blijeđenje trake, kao udio širine. */
const FADE = "7%";

/**
 * Recenzije kao red kartica u kojem je jedna uvijek otvorena: jedan cijeli citat umjesto pet skraćenih.
 * Prilagođeno iz 21st.dev komponente „Testimonial Section" (uvain/pastel-testimonial-section):
 * bez framer-motion (CSS prijelazi, gase se uz prefers-reduced-motion), ciljevi dodira ≥ 44 px,
 * bosanske oznake, a umjesto nacrtanih lica inicijali i zastavica države recenzenta.
 */
export function NovaReviews({ items, note }: { items: NovaReview[]; note?: string }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const syncEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    syncEdges();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncEdges, items.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-review-card]");
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  // Traka blijedi samo na strani gdje ima još kartica (maska radi na bilo kojoj pozadini)
  const stops = [
    `transparent 0%, #000 ${atStart ? "0%" : FADE}`,
    `#000 ${atEnd ? "100%" : `calc(100% - ${FADE})`}, transparent 100%`,
  ].join(", ");
  const mask = atStart && atEnd ? undefined : `linear-gradient(to right, ${stops})`;
  const maskStyle: CSSProperties | undefined = mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined;

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={syncEdges}
        role="group"
        aria-label={r.label}
        tabIndex={0}
        style={maskStyle}
        className="relative -mx-1 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto rounded-[16px] px-1 pt-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <ReviewCard
            key={item.id}
            item={item}
            tone={TONES[i % TONES.length]}
            open={openId === item.id}
            onToggle={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
          />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-base text-nv-muted">{note}</p>
        <div className="flex items-center gap-2">
          <NavButton onClick={() => scrollByCard(-1)} disabled={atStart} label={r.prev} flip />
          <NavButton onClick={() => scrollByCard(1)} disabled={atEnd} label={r.next} />
        </div>
      </div>
    </div>
  );
}

function ReviewCard({
  item,
  tone,
  open,
  onToggle,
}: {
  item: NovaReview;
  tone: string;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  return (
    // relative: skriveni tekst (sr-only) ostaje unutar trake koja se skrola, inače širi stranicu
    <article data-review-card className={cn("relative w-[min(84vw,340px)] shrink-0 snap-start rounded-[14px] p-5", tone)}>
      <div className="flex items-start justify-between gap-3">
        {/* Ime i država su ispod kao tekst, pa je pločica s inicijalima i zastavicom samo ukras */}
        <span
          aria-hidden
          className="relative grid size-14 shrink-0 place-items-center rounded-[12px] bg-white text-lg font-bold text-nv-heading shadow-nv-soft"
        >
          {initials(item.name)}
          <Flag country={item.country} className="absolute -right-1.5 -bottom-1.5 shadow-nv-soft" />
        </span>
        <span className="flex items-center gap-1 pt-1">
          <Star className="size-5 fill-nv-star text-nv-star" aria-hidden />
          <span className="text-base font-bold text-nv-heading tabular-nums" aria-hidden>
            {item.rating}/5
          </span>
          <span className="sr-only">{r.rating(item.rating)}</span>
        </span>
      </div>

      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg leading-tight">{item.name}</h3>
          <p className="text-base text-nv-text">{item.countryName}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? r.hide(item.name) : r.read(item.name)}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-nv-heading text-white transition-colors hover:bg-nv-primary-strong"
        >
          <Plus className={cn("size-5 transition-transform duration-200", open && "rotate-45")} aria-hidden />
        </button>
      </div>

      <div id={panelId} hidden={!open}>
        <blockquote className="pt-5 text-lg leading-relaxed text-nv-text">&bdquo;{item.quote}&ldquo;</blockquote>
        <p className="mt-4 border-t border-nv-heading/15 pt-3 text-base text-nv-text">
          {r.about} <span className="font-bold text-nv-heading">{item.about}</span> · {item.service}
        </p>
      </div>
    </article>
  );
}

function NavButton({
  onClick,
  disabled,
  label,
  flip = false,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  flip?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-12 cursor-pointer place-items-center rounded-[10px] border border-nv-control-border bg-white text-nv-heading shadow-nv-soft transition-colors enabled:hover:bg-nv-bg disabled:cursor-not-allowed disabled:opacity-40"
    >
      <ArrowRight className={cn("size-5", flip && "rotate-180")} aria-hidden />
    </button>
  );
}
