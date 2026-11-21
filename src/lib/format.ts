import type { Currency } from "@/lib/types";

export const countryNames: Record<string, string> = {
  BA: "Bosna i Hercegovina",
  DE: "Njemačka",
  AT: "Austrija",
  CH: "Švicarska",
  US: "SAD",
  SE: "Švedska",
  NL: "Holandija",
  SI: "Slovenija",
  HR: "Hrvatska",
};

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
