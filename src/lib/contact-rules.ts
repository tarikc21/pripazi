/** Pravila za kontakt formu (ista u browseru i na serveru; odgovaraju ograničenjima u bazi). */

export const CONTACT_TOPICS = ["pitanje", "racun", "prijava", "privatnost", "saradnja", "ostalo"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_RULES = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  messageMin: 10,
  messageMax: 4000,
} as const;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isContactTopic(v: unknown): v is ContactTopic {
  return typeof v === "string" && (CONTACT_TOPICS as readonly string[]).includes(v);
}

/** Stranica na koju se prijava odnosi (npr. /oglas/abc). Samo putanja na ovoj stranici, bez „//”. */
export function safePagePath(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return /^\/(?!\/)[A-Za-z0-9/_-]{0,299}$/.test(s) ? s : null;
}
