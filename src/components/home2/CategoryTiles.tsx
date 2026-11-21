import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { t } from "@/i18n";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

/** Kategorije kao velike foto-pločice. */
export function CategoryTiles({ categories, images }: { categories: Category[]; images: Record<string, string> }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/nudim?kategorija=${c.slug}`}
            className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[20px] bg-primary-deep text-on-dark sm:rounded-[24px]"
          >
            <Image
              src={images[c.slug]}
              alt=""
              fill
              sizes="(min-width: 1024px) 280px, 48vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-deep/90 via-primary-deep/25 to-transparent" aria-hidden />
            <span className="absolute top-3 left-3 grid size-9 place-items-center sm:top-4 sm:left-4 sm:size-11 rounded-full bg-surface text-primary">
              <CategoryIcon name={c.icon} className="size-5" />
            </span>
            <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-on-dark/15 opacity-0 transition-opacity group-hover:opacity-100">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
            <div className="relative p-4 sm:p-5">
              <h3 className="text-base sm:text-xl">{c.name}</h3>
              <p className="mt-1 hidden text-sm leading-relaxed text-on-dark-muted sm:block">{c.description}</p>
              <span className="sr-only">{t.home2.categories.browse}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
