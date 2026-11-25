"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/cn";

type Mode = "trazim" | "nudim";

/** Ko treba pomoć gleda ponude (/nudim); ko nudi pomoć gleda oglase ljudi koji traže (/trazim). */
const target: Record<Mode, string> = { trazim: "/nudim", nudim: "/trazim" };

interface Option {
  value: string;
  label: string;
}

const h = t.nova.hero;

/**
 * Pretraga u heru (prilagođena iz 21st.dev „Real Estate Search Hero"): umjesto jednog polja
 * ima izbor strane (trebam / nudim pomoć), uslugu i grad. Bez JavaScripta radi kao obična GET forma;
 * s njim šalje čist URL bez praznih parametara.
 */
export function NovaSearch({
  services,
  cities,
  className,
}: {
  services: Option[];
  cities: Option[];
  className?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("trazim");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const key of ["kategorija", "grad"]) {
      const value = data.get(key);
      if (typeof value === "string" && value) params.set(key, value);
    }
    const query = params.toString();
    router.push(query ? `${target[mode]}?${query}` : target[mode]);
  }

  return (
    <form
      role="search"
      aria-label={h.searchLabel}
      action={target[mode]}
      method="get"
      onSubmit={onSubmit}
      className={cn("w-full max-w-[54rem]", className)}
    >
      <fieldset className="nv-seg mx-auto mb-3 flex w-fit rounded-[12px] bg-nv-muted-bg p-1">
        <legend className="sr-only">{h.modeLegend}</legend>
        {(["trazim", "nudim"] as const).map((m) => (
          <label key={m} className="cursor-pointer">
            <input
              type="radio"
              name="uloga"
              value={m}
              checked={mode === m}
              onChange={() => setMode(m)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-[10px] px-4 text-base font-bold text-nv-muted transition-colors peer-checked:bg-white peer-checked:text-nv-heading peer-checked:shadow-nv-soft sm:px-6">
              {h.modes[m]}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col rounded-[16px] border border-nv-control-border bg-white p-2 shadow-nv-lift sm:flex-row sm:items-stretch sm:gap-2">
        <SelectField name="kategorija" label={h.service} all={h.allServices} options={services} className="max-sm:border-b max-sm:border-nv-border" />
        <span aria-hidden className="hidden w-px self-stretch bg-nv-border sm:my-2 sm:block" />
        <SelectField name="grad" label={h.city} all={h.allCities} options={cities} />
        <button
          type="submit"
          className="mt-2 flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-nv-accent-strong px-6 text-lg font-bold text-white shadow-nv-soft transition-colors hover:bg-nv-accent-deep sm:mt-0 sm:min-w-[13rem]"
        >
          <Search className="size-5" aria-hidden />
          {h.submit[mode]}
        </button>
      </div>
    </form>
  );
}

function SelectField({
  name,
  label,
  all,
  options,
  className,
}: {
  name: string;
  label: string;
  all: string;
  options: Option[];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("relative flex-1 text-left", className)}>
      <label htmlFor={id} className="pointer-events-none absolute top-2 left-4 text-base font-bold text-nv-muted">
        {label}
      </label>
      <select
        id={id}
        name={name}
        defaultValue=""
        className="h-16 w-full cursor-pointer appearance-none rounded-[12px] bg-transparent pt-7 pr-11 pb-1.5 pl-4 text-lg text-nv-heading transition-colors hover:bg-nv-bg"
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-nv-primary-strong" aria-hidden />
    </div>
  );
}
