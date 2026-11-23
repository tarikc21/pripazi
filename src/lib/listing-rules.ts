import type { Currency, Frequency, ListingType } from "@/lib/types";

/** Pravila za oglas (ista u browseru i na serveru; odgovaraju ograničenjima u bazi). */
export const LISTING_RULES = {
  titleMin: 5,
  titleMax: 120,
  descMin: 20,
  descMax: 5000,
  maxImages: 5,
  maxImageMB: 5,
  priceMax: 100000,
  imageTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

export interface ListingInput {
  type: ListingType | "";
  categorySlug: string;
  title: string;
  description: string;
  city: string;
  frequency: Frequency;
  priceMin: number | null;
  priceMax: number | null;
  currency: Currency;
  images: string[];
}

export const emptyListing: ListingInput = {
  type: "",
  categorySlug: "",
  title: "",
  description: "",
  city: "",
  frequency: "po_dogovoru",
  priceMin: null,
  priceMax: null,
  currency: "KM",
  images: [],
};

export type ListingField = "type" | "categorySlug" | "title" | "description" | "city" | "frequency" | "price" | "images";

/** Greške po polju (ključ → poruka). Prazan objekat = sve u redu. */
export function validateListing(
  v: ListingInput,
  ctx: { categories: string[]; cities: string[] },
  fields?: ListingField[],
): Partial<Record<ListingField, string>> {
  const R = LISTING_RULES;
  const check = (f: ListingField) => !fields || fields.includes(f);
  const e: Partial<Record<ListingField, string>> = {};

  if (check("type") && v.type !== "trazim" && v.type !== "nudim") e.type = "Izaberi da li tražiš ili nudiš.";
  if (check("categorySlug") && !ctx.categories.includes(v.categorySlug)) e.categorySlug = "Izaberi kategoriju.";
  if (check("title")) {
    const n = v.title.trim().length;
    if (n < R.titleMin) e.title = `Naslov treba imati bar ${R.titleMin} znakova.`;
    else if (n > R.titleMax) e.title = `Naslov može imati najviše ${R.titleMax} znakova.`;
  }
  if (check("description")) {
    const n = v.description.trim().length;
    if (n < R.descMin) e.description = `Opis treba imati bar ${R.descMin} znakova. Napiši šta tačno treba.`;
    else if (n > R.descMax) e.description = `Opis može imati najviše ${R.descMax} znakova.`;
  }
  if (check("city") && !ctx.cities.includes(v.city)) e.city = "Izaberi grad.";
  if (check("frequency") && !["jednom", "sedmicno", "mjesecno", "po_dogovoru"].includes(v.frequency)) e.frequency = "Izaberi učestalost.";
  if (check("price")) {
    const bad = (n: number | null) => n !== null && (!Number.isFinite(n) || n < 0 || n > R.priceMax);
    if (bad(v.priceMin) || bad(v.priceMax)) e.price = "Cijena nije ispravna.";
    else if (v.priceMin !== null && v.priceMax !== null && v.priceMax < v.priceMin) e.price = "Gornja cijena mora biti veća od donje.";
    else if (!["KM", "EUR"].includes(v.currency)) e.price = "Izaberi valutu.";
  }
  if (check("images") && v.images.length > R.maxImages) e.images = `Najviše ${R.maxImages} slika.`;
  return e;
}
