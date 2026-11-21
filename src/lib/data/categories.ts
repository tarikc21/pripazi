import type { Category } from "@/lib/types";

/** Seed kategorija (PLAN.md tačka 1). U bazi: tabela `categories`. */
export const categories: Category[] = [
  {
    id: 1,
    slug: "cuvanje-kuce",
    name: "Čuvanje kuće",
    description: "Obilazak, košenje trave, provjera krova i vode, čišćenje pred dolazak.",
    icon: "home",
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "briga-o-roditeljima",
    name: "Briga o roditeljima",
    description: "Društvo, kupovina, pratnja do doktora, pomoć u kući.",
    icon: "heart-handshake",
    sortOrder: 2,
  },
  {
    id: 3,
    slug: "ljubimci",
    name: "Ljubimci",
    description: "Šetanje psa, čuvanje i hranjenje dok si odsutan.",
    icon: "paw-print",
    sortOrder: 3,
  },
  {
    id: 4,
    slug: "ostalo",
    name: "Ostalo",
    description: "Majstori, automehaničar, pranje auta, prevoz s aerodroma.",
    icon: "wrench",
    sortOrder: 4,
  },
];
