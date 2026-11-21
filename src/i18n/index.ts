import { bs, type Dictionary } from "./bs";

export const locales = ["bs"] as const; // kasnije: "de", "en"
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "bs";

const dictionaries: Record<Locale, Dictionary> = { bs };

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

/** Rječnik za zadani jezik. Kad dođe više jezika, ovo zamijeniti s getDictionary(locale). */
export const t = getDictionary();
