/** Pravila za recenzije (PLAN.md 7.2); ista u browseru i na serveru, u skladu s bazom. */
export const REVIEW_RULES = {
  waitHours: 24,
  textMin: 10,
  textMax: 2000,
  replyMin: 2,
  replyMax: 2000,
} as const;

/** Od kada se smije ostaviti recenzija (24 h nakon potvrde dogovora). */
export function reviewOpensAt(dealConfirmedAt: string): Date {
  return new Date(new Date(dealConfirmedAt).getTime() + REVIEW_RULES.waitHours * 3600 * 1000);
}
