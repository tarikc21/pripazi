import type { Profile } from "@/lib/types";

/** Bayesov prosjek (PLAN.md 7.3): m = 4.0, C = 5 */
export const BAYES_M = 4.0;
export const BAYES_C = 5;

export function bayesianRating(avg: number, count: number): number {
  if (count === 0) return 0;
  return (BAYES_C * BAYES_M + avg * count) / (BAYES_C + count);
}

function monthsSince(iso: string, now: Date): number {
  const d = new Date(iso);
  return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
}

/**
 * Trust Score 0–100 (PLAN.md 7.3). Ista formula će biti SQL funkcija u Fazi 2.
 * `now` se prosljeđuje izvana da rezultat bude deterministički.
 */
export function trustScore(p: Profile, now: Date): number {
  let score = 0;
  if (p.idVerified) score += 30;
  if (p.phoneVerified) score += 10;
  if (p.emailVerified) score += 5;

  if (p.ratingCount > 0) {
    const b = bayesianRating(p.ratingAvg, p.ratingCount);
    score += ((b - 1) / 4) * 35;
  }
  score += Math.min(p.ratingCount / 5, 1) * 10;
  score += Math.min(Math.max(monthsSince(p.createdAt, now), 0) / 6, 1) * 5;
  if (p.avatarUrl && p.bio.trim().length > 0) score += 5;
  score -= p.confirmedReports * 10;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export type TrustLevel = "novi" | "pouzdan" | "vrloPouzdan";

export function trustLevel(score: number): TrustLevel {
  if (score >= 70) return "vrloPouzdan";
  if (score >= 40) return "pouzdan";
  return "novi";
}
