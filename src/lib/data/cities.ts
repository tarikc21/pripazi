import type { City } from "@/lib/types";

/** Veći gradovi u BiH (seed). U bazi: tabela `cities`, lako se dodaju novi. */
export const cities: City[] = [
  { slug: "sarajevo", name: "Sarajevo", locative: "u Sarajevu" },
  { slug: "banja-luka", name: "Banja Luka", locative: "u Banjoj Luci" },
  { slug: "tuzla", name: "Tuzla", locative: "u Tuzli" },
  { slug: "zenica", name: "Zenica", locative: "u Zenici" },
  { slug: "mostar", name: "Mostar", locative: "u Mostaru" },
  { slug: "bihac", name: "Bihać", locative: "u Bihaću" },
  { slug: "cazin", name: "Cazin", locative: "u Cazinu" },
  { slug: "velika-kladusa", name: "Velika Kladuša", locative: "u Velikoj Kladuši" },
  { slug: "bosanska-krupa", name: "Bosanska Krupa", locative: "u Bosanskoj Krupi" },
  { slug: "sanski-most", name: "Sanski Most", locative: "u Sanskom Mostu" },
  { slug: "prijedor", name: "Prijedor", locative: "u Prijedoru" },
  { slug: "brcko", name: "Brčko", locative: "u Brčkom" },
  { slug: "bijeljina", name: "Bijeljina", locative: "u Bijeljini" },
  { slug: "doboj", name: "Doboj", locative: "u Doboju" },
  { slug: "travnik", name: "Travnik", locative: "u Travniku" },
  { slug: "bugojno", name: "Bugojno", locative: "u Bugojnu" },
  { slug: "visoko", name: "Visoko", locative: "u Visokom" },
  { slug: "kakanj", name: "Kakanj", locative: "u Kaknju" },
  { slug: "zavidovici", name: "Zavidovići", locative: "u Zavidovićima" },
  { slug: "tesanj", name: "Tešanj", locative: "u Tešnju" },
  { slug: "maglaj", name: "Maglaj", locative: "u Maglaju" },
  { slug: "gracanica", name: "Gračanica", locative: "u Gračanici" },
  { slug: "gradacac", name: "Gradačac", locative: "u Gradačcu" },
  { slug: "lukavac", name: "Lukavac", locative: "u Lukavcu" },
  { slug: "zivinice", name: "Živinice", locative: "u Živinicama" },
  { slug: "srebrenik", name: "Srebrenik", locative: "u Srebreniku" },
  { slug: "gorazde", name: "Goražde", locative: "u Goraždu" },
  { slug: "konjic", name: "Konjic", locative: "u Konjicu" },
  { slug: "livno", name: "Livno", locative: "u Livnu" },
  { slug: "siroki-brijeg", name: "Široki Brijeg", locative: "u Širokom Brijegu" },
  { slug: "trebinje", name: "Trebinje", locative: "u Trebinju" },
];

export function cityName(slug: string | null): string {
  if (!slug) return "";
  return cities.find((c) => c.slug === slug)?.name ?? slug;
}
