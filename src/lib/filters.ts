import type { Frequency, OfferFilters, OfferSort, SeekFilters } from "@/lib/types";
import { categories } from "@/lib/data/categories";
import { cities } from "@/lib/data/cities";
import { FREQUENCIES, MIN_RATINGS } from "@/lib/filter-options";

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const known = (v: string | undefined, list: { slug: string }[]) => (v && list.some((x) => x.slug === v) ? v : undefined);

const SORTS: OfferSort[] = ["pouzdani", "ocjena", "novi"];

/** URL parametri → filteri za „Nudim". Nepoznate vrijednosti se ignorišu. */
export function parseOfferFilters(sp: SP): OfferFilters {
  const min = Number(one(sp.ocjena));
  const sort = one(sp.sort) as OfferSort | undefined;
  return {
    kategorija: known(one(sp.kategorija), categories),
    grad: known(one(sp.grad), cities),
    provjereni: one(sp.provjereni) === "1",
    minOcjena: (MIN_RATINGS as readonly number[]).includes(min) ? min : undefined,
    sort: sort && SORTS.includes(sort) ? sort : undefined,
  };
}

/** URL parametri → filteri za „Tražim". */
export function parseSeekFilters(sp: SP): SeekFilters {
  const f = one(sp.ucestalost) as Frequency | undefined;
  return {
    kategorija: known(one(sp.kategorija), categories),
    grad: known(one(sp.grad), cities),
    ucestalost: f && FREQUENCIES.includes(f) ? f : undefined,
  };
}

/** Filteri → čiste vrijednosti za URL (samo poznate, bez praznih). */
export function filtersToParams(f: OfferFilters | SeekFilters): Record<string, string> {
  const out: Record<string, string> = {};
  if (f.kategorija) out.kategorija = f.kategorija;
  if (f.grad) out.grad = f.grad;
  if ("provjereni" in f && f.provjereni) out.provjereni = "1";
  if ("minOcjena" in f && f.minOcjena) out.ocjena = String(f.minOcjena);
  if ("sort" in f && f.sort && f.sort !== "pouzdani") out.sort = f.sort;
  if ("ucestalost" in f && f.ucestalost) out.ucestalost = f.ucestalost;
  return out;
}
