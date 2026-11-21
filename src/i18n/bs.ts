/**
 * Svi tekstovi stranice na bosanskom.
 * Za njemački/engleski (Faza 3) napraviti de.ts / en.ts s istim oblikom (tip `Dictionary`).
 */
export const bs = {
  meta: {
    siteName: "Pripazi",
    title: "Pripazi – provjereni ljudi za tvoju kuću, roditelje i ljubimce u BiH",
    description:
      "Živiš vani? Pronađi provjerenu osobu u BiH koja će pripaziti kuću, obići roditelje ili prošetati psa. Besplatni oglasi, stvarne recenzije.",
  },
  nav: {
    seeking: "Tražim",
    offering: "Nudim",
    howItWorks: "Kako radi",
    login: "Prijava",
    postListing: "Objavi oglas",
    home: "Početna",
    search: "Pretraga",
    post: "Objavi",
    messages: "Poruke",
    profile: "Profil",
    mainMenu: "Glavni meni",
    homeLink: "Pripazi – početna",
  },
  hero: {
    titleLine1: "Neko ko će pripaziti",
    titleLine2: "dok si daleko.",
    subtitle: "Provjereni ljudi za tvoju kuću, roditelje i ljubimce u BiH.",
    findService: "Pronađi uslugu",
    offerService: "Ponudi uslugu",
    exampleLabel: "Primjer oglasa",
  },
  search: {
    category: "Kategorija",
    allCategories: "Sve kategorije",
    city: "Grad",
    allCities: "Svi gradovi",
    submit: "Traži",
    label: "Pretraga usluga",
  },
  categories: {
    title: "Šta ti treba?",
    subtitle: "Izaberi uslugu i pogledaj ljude iz svog grada.",
  },
  diaspora: {
    eyebrow: "Za dijasporu",
    title: "Živiš vani? Nađi provjerenu osobu u svom gradu.",
    text: "Iz Njemačke, Austrije ili Amerike teško je stići do svega. Na Pripazi možeš naći nekoga ko će obići kuću prije zime, odvesti mamu doktoru ili nahraniti mačku, i vidjeti šta o toj osobi kažu drugi.",
    points: [
      "Bedž „Provjeren” znači da smo pregledali ličnu kartu",
      "Recenzije mogu ostaviti samo ljudi koji su se stvarno dogovorili",
      "Dogovarate se direktno, bez provizije",
    ],
    cta: "Pogledaj ponude",
  },
  latest: {
    title: "Najnoviji oglasi",
    subtitle: "Ljudi kojima trenutno treba pomoć.",
    all: "Svi oglasi",
  },
  topProviders: {
    title: "Najbolje ocijenjeni",
    subtitle: "Pružaoci usluga s najviše povjerenja.",
    all: "Svi pružaoci",
  },
  howItWorks: {
    title: "Kako radi",
    subtitle: "Tri koraka do osobe kojoj možeš vjerovati.",
    steps: [
      {
        title: "Objavi ili potraži",
        text: "Napiši šta ti treba i gdje, ili pregledaj ponude ljudi iz tog grada.",
      },
      {
        title: "Dopisuj se i dogovori",
        text: "Pošalji poruku preko stranice. Telefon i adresa ostaju privatni dok ti ne odlučiš.",
      },
      {
        title: "Ocijenite jedni druge",
        text: "Nakon obavljenog posla obje strane ostave recenziju. Tako drugi znaju kome mogu vjerovati.",
      },
    ],
  },
  listing: {
    verified: "Provjeren",
    reviews: (n: number) => (n === 1 ? "1 recenzija" : n >= 2 && n <= 4 ? `${n} recenzije` : `${n} recenzija`),
    noReviews: "Još nema recenzija",
    priceFrom: "od",
    priceByAgreement: "Po dogovoru",
    budget: "Budžet",
    postedAgo: (s: string) => `prije ${s}`,
    livesIn: "Živi u",
    example: "Primjer",
    seeking: "Tražim",
    offering: "Nudim",
    frequency: {
      jednom: "Jednom",
      sedmicno: "Sedmično",
      mjesecno: "Mjesečno",
      po_dogovoru: "Po dogovoru",
    },
  },
  trust: {
    label: "Trust Score",
    levels: { novi: "Novi", pouzdan: "Pouzdan", vrloPouzdan: "Vrlo pouzdan" },
  },
  footer: {
    tagline: "Provjereni ljudi za tvoju kuću, roditelje i ljubimce u BiH.",
    about: "O nama",
    rules: "Pravila korištenja",
    privacy: "Politika privatnosti",
    safety: "Savjeti za sigurnost",
    contact: "Kontakt",
    services: "Usluge",
    platform: "Pripazi",
    rights: (year: number) => `© ${year} Pripazi. Sva prava zadržana.`,
    noPayments: "Pripazi ne učestvuje u plaćanju između korisnika.",
  },
} as const;

export type Dictionary = typeof bs;
