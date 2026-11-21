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
  home2: {
    eyebrow: "Za sve koji su daleko od kuće",
    titleStart: "Neko ko će",
    titleHighlight: "pripaziti",
    titleEnd: "dok si daleko.",
    subtitle:
      "Kuća, roditelji, ljubimac. Nađi provjerenu osobu u svom gradu u BiH i dogovori se direktno, bez provizije.",
    facts: ["Objava je besplatna", "Bez provizije", "Kontakt preko poruka"],
    collage: {
      verified: "Provjeren identitet",
      messageFrom: "Amra H. · Cazin",
      message: "Obišla sam kuću. Voda i struja su u redu, slike su u prilogu.",
      houseAlt: "Kuća s dvorištem",
      elderAlt: "Stariji par u šetnji",
      dogAlt: "Psi u šetnji",
    },
    sides: {
      seek: {
        title: "Trebam pomoć",
        text: "Napiši šta ti treba i gdje. Ljudi iz tog grada ti se jave porukom.",
        cta: "Objavi šta tražiš",
        browse: "Pogledaj ko nudi",
      },
      offer: {
        title: "Nudim pomoć",
        text: "Imaš vremena i volje? Napravi profil, potvrdi identitet i skupljaj recenzije.",
        cta: "Ponudi uslugu",
        browse: "Pogledaj ko traži",
      },
    },
    categories: {
      title: "Sa čim ti možemo pomoći",
      subtitle: "Četiri najčešće stvari koje ljudi traže dok su vani.",
      browse: "Pogledaj",
    },
    trust: {
      eyebrow: "Povjerenje",
      title: "Kako znaš kome možeš vjerovati",
      text: "Svaki profil ima Trust Score od 0 do 100. Računa se sam, iz provjera i stvarnih recenzija, i niko ga ne može kupiti.",
      points: [
        {
          title: "Provjeren identitet",
          text: "Ručno pregledamo ličnu kartu i selfie. Nakon provjere slike brišemo.",
        },
        {
          title: "Samo stvarne recenzije",
          text: "Ocjenu možeš ostaviti tek kad ste se dopisivali preko stranice i obje strane potvrdile dogovor.",
        },
        {
          title: "Privatnost",
          text: "Adresa i telefon se ne prikazuju javno. Sve ide preko poruka dok ti ne odlučiš drugačije.",
        },
      ],
      cardTitle: "Primjer Trust Score-a",
      factors: {
        id: "Provjeren identitet",
        phone: "Potvrđen telefon",
        email: "Potvrđen email",
        rating: "Ocjene",
        count: "Broj recenzija",
        age: "Starost računa",
        profile: "Popunjen profil",
      },
      of: (n: number) => `od ${n}`,
    },
    listings: {
      title: "Na Pripazi trenutno",
      tabOffer: "Nude pomoć",
      tabSeek: "Traže pomoć",
      allOffer: "Svi koji nude",
      allSeek: "Svi koji traže",
    },
    cities: {
      title: "Pronađi pomoć u svom gradu",
      subtitle: "Pokrivamo veće gradove širom BiH, a lista raste.",
    },
    faq: {
      title: "Česta pitanja",
      items: [
        {
          q: "Koliko košta korištenje Pripazi?",
          a: "Objava oglasa i dopisivanje su besplatni. Cijenu usluge dogovarate direktno s osobom, a Pripazi ne uzima proviziju.",
        },
        {
          q: "Kako plaćam osobu koja mi pomaže?",
          a: "Plaćanje dogovarate sami: gotovinom, preko banke ili kako vam odgovara. Pripazi ne učestvuje u plaćanju. Savjetujemo da ne plaćate unaprijed nekome koga ne poznajete.",
        },
        {
          q: "Šta znači bedž „Provjeren”?",
          a: "Osoba je poslala ličnu kartu i selfie, a mi smo ručno provjerili da se podaci slažu. Slike lične karte se brišu odmah nakon provjere.",
        },
        {
          q: "Mogu li tražiti njegu za roditelje?",
          a: "Pripazi je za društvo, kupovinu, pratnju do doktora i pomoć u kući. Medicinsku njegu treba tražiti od zdravstvenih ustanova.",
        },
        {
          q: "Živim u Njemačkoj. Mogu li objaviti oglas odatle?",
          a: "Da, većina ljudi koji traže pomoć živi vani. Pri registraciji izabereš državu u kojoj živiš, a u oglasu grad u BiH gdje ti treba pomoć.",
        },
      ],
    },
    finalCta: {
      title: "Objavi oglas za dvije minute",
      text: "Besplatno je. Ljudi iz tvog grada će ti se javiti porukom.",
      primary: "Objavi oglas",
      secondary: "Pogledaj ponude",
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
