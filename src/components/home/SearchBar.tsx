import { ChevronDown, MapPin, Search, Shapes } from "lucide-react";
import type { ReactNode } from "react";
import type { Category, City } from "@/lib/types";
import { t } from "@/i18n";
import { Button } from "@/components/ui/Button";

function SelectField({
  name,
  label,
  icon,
  children,
}: {
  name: string;
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="relative flex flex-1 items-center gap-3 rounded-full border border-border bg-surface px-4 transition-colors focus-within:border-primary">
      <span className="text-primary" aria-hidden>
        {icon}
      </span>
      <span className="sr-only">{label}</span>
      <select name={name} defaultValue="" className="h-12 w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium text-text outline-none">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 size-4 text-muted" aria-hidden />
    </label>
  );
}

/** Traka za pretragu ispod hera (PLAN.md 5.1). Obična GET forma, radi i bez JavaScripta. */
export function SearchBar({ categories, cities }: { categories: Category[]; cities: City[] }) {
  return (
    <form
      action="/nudim"
      method="get"
      role="search"
      aria-label={t.search.label}
      className="flex flex-col gap-3 rounded-[28px] border border-border bg-surface p-3 shadow-card sm:flex-row sm:rounded-full"
    >
      <SelectField name="kategorija" label={t.search.category} icon={<Shapes className="size-4" />}>
        <option value="">{t.search.allCategories}</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <SelectField name="grad" label={t.search.city} icon={<MapPin className="size-4" />}>
        <option value="">{t.search.allCities}</option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <Button type="submit" size="lg" icon={<Search className="size-4" />} className="sm:px-8">
        {t.search.submit}
      </Button>
    </form>
  );
}
