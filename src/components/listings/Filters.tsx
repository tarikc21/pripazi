"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { ArrowDownUp, BadgeCheck, MapPin, Shapes, Star, X } from "lucide-react";
import type { Category, City } from "@/lib/types";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";
import { FREQUENCIES, MIN_RATINGS } from "@/lib/filter-options";
import { formatRating } from "@/lib/format";
import { Select } from "@/components/ui/Select";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
        active ? "border-primary bg-primary text-on-primary" : "border-border bg-surface text-text hover:border-primary/50",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Filteri za liste „Nudim" i „Tražim". Stanje je u URL-u, pa se link može podijeliti.
 * Trenutne vrijednosti stižu sa servera (`current`), da server i browser prikažu isto.
 */
export function Filters({
  kind,
  categories,
  cities,
  current,
}: {
  kind: "offer" | "seek";
  categories: Category[];
  cities: City[];
  current: Record<string, string>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const L = t.lists;

  const get = (k: string) => current[k] ?? "";
  function set(k: string, v: string) {
    const next = new URLSearchParams(current);
    if (v) next.set(k, v);
    else next.delete(k);
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }
  const hasAny = Object.values(current).some(Boolean);

  return (
    <div
      className={cn(
        "rounded-[24px] border border-border bg-surface p-3 shadow-card transition-opacity sm:p-4",
        pending && "opacity-70",
      )}
      aria-busy={pending}
    >
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
        <Select
          label={t.search.category}
          icon={<Shapes className="size-4" />}
          allLabel={t.search.allCategories}
          value={get("kategorija")}
          onValueChange={(v) => set("kategorija", v)}
          options={categories.map((c) => ({ value: c.slug, label: c.name, icon: <CategoryIcon name={c.icon} className="size-4" /> }))}
        />
        <Select
          label={t.search.city}
          icon={<MapPin className="size-4" />}
          allLabel={t.search.allCities}
          value={get("grad")}
          onValueChange={(v) => set("grad", v)}
          options={cities.map((c) => ({ value: c.slug, label: c.name }))}
          searchable
          searchPlaceholder={t.search.findCity}
          noResults={t.search.noResults}
        />
        {kind === "offer" && (
          <Select
            label={L.sort}
            icon={<ArrowDownUp className="size-4" />}
            allLabel={L.sorts.pouzdani}
            value={get("sort")}
            onValueChange={(v) => set("sort", v)}
            options={[
              { value: "ocjena", label: L.sorts.ocjena },
              { value: "novi", label: L.sorts.novi },
            ]}
            className="sm:col-span-2 lg:col-span-1 lg:min-w-[220px]"
          />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {kind === "offer" ? (
          <>
            <Chip active={get("provjereni") === "1"} onClick={() => set("provjereni", get("provjereni") === "1" ? "" : "1")}>
              <BadgeCheck className="size-4" aria-hidden />
              {L.onlyVerified}
            </Chip>
            <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden />
            <span className="px-1 text-sm text-muted" id="ocjena-label">
              {L.minRating}:
            </span>
            <div role="group" aria-labelledby="ocjena-label" className="flex flex-wrap gap-2">
              <Chip active={!get("ocjena")} onClick={() => set("ocjena", "")}>
                {L.anyRating}
              </Chip>
              {MIN_RATINGS.map((r) => (
                <Chip key={r} active={get("ocjena") === String(r)} onClick={() => set("ocjena", String(r))}>
                  <Star className="size-3.5 fill-star text-star" aria-hidden />
                  {formatRating(r)}+
                </Chip>
              ))}
            </div>
          </>
        ) : (
          <>
            <span className="px-1 text-sm text-muted" id="ucestalost-label">
              {L.frequency}:
            </span>
            <div role="group" aria-labelledby="ucestalost-label" className="flex flex-wrap gap-2">
              <Chip active={!get("ucestalost")} onClick={() => set("ucestalost", "")}>
                {L.anyFrequency}
              </Chip>
              {FREQUENCIES.map((f) => (
                <Chip key={f} active={get("ucestalost") === f} onClick={() => set("ucestalost", f)}>
                  {t.listing.frequency[f]}
                </Chip>
              ))}
            </div>
          </>
        )}

        {hasAny && (
          <button
            type="button"
            onClick={() => startTransition(() => router.push(pathname, { scroll: false }))}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary hover:bg-bg-soft"
          >
            <X className="size-4" aria-hidden />
            {L.clear}
          </button>
        )}
      </div>
    </div>
  );
}
