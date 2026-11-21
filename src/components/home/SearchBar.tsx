import { MapPin, Search, Shapes } from "lucide-react";
import type { Category, City } from "@/lib/types";
import { t } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Select } from "@/components/ui/Select";

/** Traka za pretragu (kategorija + grad). Obična GET forma na /nudim. */
export function SearchBar({ categories, cities }: { categories: Category[]; cities: City[] }) {
  return (
    <form
      action="/nudim"
      method="get"
      role="search"
      aria-label={t.search.label}
      className="flex flex-col gap-2 rounded-[28px] border border-border bg-surface p-2 shadow-float ring-1 ring-primary/5 sm:flex-row sm:rounded-full"
    >
      <Select
        name="kategorija"
        label={t.search.category}
        icon={<Shapes className="size-4" />}
        allLabel={t.search.allCategories}
        options={categories.map((c) => ({
          value: c.slug,
          label: c.name,
          icon: <CategoryIcon name={c.icon} className="size-4" />,
        }))}
      />
      <Select
        name="grad"
        label={t.search.city}
        icon={<MapPin className="size-4" />}
        allLabel={t.search.allCities}
        options={cities.map((c) => ({ value: c.slug, label: c.name }))}
        searchable
        searchPlaceholder={t.search.findCity}
        noResults={t.search.noResults}
      />
      <Button type="submit" size="lg" icon={<Search className="size-4" />} className="h-12 sm:px-7">
        {t.search.submit}
      </Button>
    </form>
  );
}
