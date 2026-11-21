import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/nudim?kategorija=${category.slug}`}
      className="group flex h-full flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-float"
    >
      <span className="grid size-12 place-items-center rounded-full bg-bg-soft text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
        <CategoryIcon name={category.icon} className="size-6" />
      </span>
      <div>
        <h3 className="text-lg">{category.name}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{category.description}</p>
      </div>
      <ArrowRight
        className="mt-auto size-5 text-primary transition-transform group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}
