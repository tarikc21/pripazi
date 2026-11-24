"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import type { Category, City } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Select } from "@/components/ui/Select";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

type Mode = "nudim" | "trazim";

/** Ravni „widget" u heru: šta tražiš, gdje, i jedan klik do rezultata. */
export function FlatSearchWidget({
  categories,
  cities,
  counts,
}: {
  categories: Category[];
  cities: City[];
  /** Broj aktivnih oglasa po vrsti i kategoriji */
  counts: Record<Mode, Record<string, number>>;
}) {
  const [mode, setMode] = useState<Mode>("nudim");
  const [cat, setCat] = useState("");
  const [city, setCity] = useState("");

  const base = mode === "nudim" ? "/nudim" : "/trazim";
  const qs = new URLSearchParams({ ...(cat && { kategorija: cat }), ...(city && { grad: city }) }).toString();
  const href = qs ? `${base}?${qs}` : base;
  const total = cat ? (counts[mode][cat] ?? 0) : Object.values(counts[mode]).reduce((a, b) => a + b, 0);

  return (
    <div className="rounded-[28px] bg-surface p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">Šta ti treba?</p>
        <span className="rounded-full bg-bg px-3 py-1 text-xs font-semibold text-muted">{cities.length} gradova</span>
      </div>

      {/* Segmentirani prekidač */}
      <div role="group" aria-label="Vrsta oglasa" className="mt-4 grid grid-cols-2 rounded-full border border-border p-1">
        {(
          [
            ["nudim", "Tražim pomoć"],
            ["trazim", "Nudim pomoć"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "h-11 rounded-full text-sm font-semibold transition-colors",
              mode === m ? "bg-primary-deep text-on-dark" : "text-text hover:bg-bg",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Kategorije kao pilule */}
      <div className="mt-4 flex flex-wrap gap-2">
        {[{ slug: "", name: "Sve", icon: null as null | Category["icon"] }, ...categories].map((c) => (
          <button
            key={c.slug || "sve"}
            type="button"
            aria-pressed={cat === c.slug}
            onClick={() => setCat(c.slug)}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
              cat === c.slug ? "bg-mint text-primary" : "bg-bg text-text hover:bg-sand",
            )}
          >
            {c.icon && <CategoryIcon name={c.icon} className="size-4" />}
            {c.name}
          </button>
        ))}
      </div>

      {/* Veliki broj */}
      <div className="mt-6 flex items-end justify-between gap-4 border-b border-border pb-4">
        <p className="text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">{total}</p>
        <p className="pb-2 text-right text-sm font-semibold text-muted">
          {mode === "nudim" ? "ljudi nudi pomoć" : "ljudi traži pomoć"}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <Select
          label="Grad"
          icon={<MapPin className="size-4" />}
          allLabel="Svi gradovi"
          value={city}
          onValueChange={setCity}
          options={cities.map((c) => ({ value: c.slug, label: c.name }))}
          searchable
          searchPlaceholder="Upiši grad…"
          noResults="Nema tog grada u listi"
        />
        <Link
          href={href}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-semibold text-text transition-colors hover:bg-accent/85"
        >
          {mode === "nudim" ? "Pronađi pomoć" : "Pogledaj oglase"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
