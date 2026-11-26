import type { Currency } from "@/lib/types";

export const countryNames: Record<string, string> = {
  BA: "Bosna i Hercegovina",
  DE: "Njemačka",
  AT: "Austrija",
  CH: "Švicarska",
  SE: "Švedska",
  NL: "Holandija",
  BE: "Belgija",
  DK: "Danska",
  NO: "Norveška",
  FR: "Francuska",
  IT: "Italija",
  SI: "Slovenija",
  HR: "Hrvatska",
  RS: "Srbija",
  ME: "Crna Gora",
  GB: "Velika Britanija",
  IE: "Irska",
  US: "SAD",
  CA: "Kanada",
  AU: "Australija",
  TR: "Turska",
};

/** Države dijaspore za registraciju (bez BiH) */
export const abroadCountries = Object.keys(countryNames).filter((c) => c !== "BA");

export function formatPrice(min: number | null, max: number | null, currency: Currency): string | null {
  if (min === null && max === null) return null;
  const fmt = (n: number) => `${n} ${currency}`;
  if (min !== null && max !== null) return `${min}–${fmt(max)}`;
  return fmt((min ?? max)!);
}

export function formatRating(n: number): string {
  return n.toFixed(1).replace(".", ",");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const MONTHS = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];

/** „novembar 2026" (bez zavisnosti od jezika browsera) */
export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** „21. 11. 2026." */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}. ${d.getUTCFullYear()}.`;
}

const dateTimeFmt = new Intl.DateTimeFormat("bs-BA", {
  timeZone: "Europe/Sarajevo",
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** „27. 11. 2026. 14:30" po vremenu u BiH (isto na serveru i u browseru, bez razlike pri hidrataciji). */
export function formatDateTime(iso: string | Date): string {
  return dateTimeFmt.format(typeof iso === "string" ? new Date(iso) : iso);
}
