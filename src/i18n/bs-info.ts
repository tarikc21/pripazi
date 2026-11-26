import type { ContactTopic } from "@/lib/contact-rules";

/*
 * Tekstovi informativnih stranica iz footera: O nama, Savjeti za sigurnost,
 * Pravila korištenja, Politika privatnosti i Kontakt. U rječniku su pod t.info.
 *
 * U tekstu: [natpis](/putanja) je link, a **tekst** je podebljan (components/info/RichText.tsx).
 *
 * Politiku privatnosti ažurirati kad se doda novi vanjski servis ili nova vrsta podataka:
 * servis za email (Resend), verifikacija lične karte, analitika, plaćanje istaknutih oglasa…
 * i tada promijeniti datum `updated`.
 */

export type InfoBlock = string | { list: readonly string[] };

export interface InfoSection {
  id: string;
  title: string;
  blocks: readonly InfoBlock[];
}

export interface LegalDocument {
  metaTitle: string;
  metaDescription: string;
  title: string;
  subtitle: string;
  /** Datum posljednje izmjene (GGGG-MM-DD) */
  updated: string;
  intro: string;
  sections: readonly InfoSection[];
}

export type TipIcon = "search" | "meet" | "money" | "key" | "parents" | "pets" | "warning";

export interface TipGroup {
  id: string;
  icon: TipIcon;
  title: string;
  intro?: string;
  tips: readonly string[];
}

export type TrustIcon = "reviews" | "score" | "badge" | "privacy";

const rules: LegalDocument = {
  metaTitle: "Pravila korištenja",
  metaDescription:
    "Pravila korištenja stranice Pripazi.ba: računi, oglasi, poruke, dogovori, recenzije i odgovornost korisnika.",
  title: "Pravila korištenja",
  subtitle: "Šta možeš, šta nije dozvoljeno i ko za šta odgovara.",
  updated: "2026-11-26",
  intro:
    "Ova pravila važe za svakoga ko koristi Pripazi.ba. Korištenjem stranice prihvataš ova pravila, pa ih pročitaj prije registracije.",
  sections: [
    {
      id: "sta-je-pripazi",
      title: "Šta je Pripazi",
      blocks: [
        "Pripazi.ba je oglasnik koji spaja ljude koji traže pomoć (čuvanje kuće, briga o roditeljima, ljubimci i slične usluge) s ljudima koji te usluge nude u Bosni i Hercegovini.",
        "Pripazi nije strana u dogovoru između korisnika. Ne zapošljavamo ljude koji nude usluge, ne garantujemo za njihov rad i ne učestvujemo u plaćanju.",
      ],
    },
    {
      id: "racun",
      title: "Račun",
      blocks: [
        {
          list: [
            "Stranicu mogu koristiti osobe starije od 18 godina.",
            "Podaci na profilu moraju biti tačni. Nije dozvoljeno predstavljati se kao neko drugi.",
            "Jedna osoba ima jedan račun. Lažne i duple račune brišemo.",
            "Lozinku čuvaj za sebe. Za sve što se radi s tvog računa odgovaraš ti.",
          ],
        },
      ],
    },
    {
      id: "oglasi",
      title: "Oglasi",
      blocks: [
        "Oglas mora opisivati stvarnu uslugu koju tražiš ili nudiš, s tačnim gradom i okvirnom cijenom ako je imaš. Dnevno možeš objaviti najviše 10 oglasa.",
        "U oglasima nije dozvoljeno:",
        {
          list: [
            "nuditi ili tražiti medicinske usluge (njega, davanje terapije, injekcije): briga o roditeljima na Pripazi nije medicinska njega",
            "nezakonite usluge i sadržaj za odrasle",
            "uvredljiv, diskriminirajući ili lažan sadržaj",
            "tuđe fotografije bez dozvole",
            "spam, isti oglas objavljen više puta i reklamiranje drugih stranica",
            "broj telefona, email ili tačna adresa u tekstu ili na slikama: kontakt ide preko poruka, radi sigurnosti",
          ],
        },
      ],
    },
    {
      id: "poruke",
      title: "Poruke",
      blocks: [
        "Poruke služe za dogovor oko oglasa. Nije dozvoljeno slati reklame, uznemiravati ili prijetiti.",
        "Da spriječimo spam, broj poruka u minuti je ograničen.",
      ],
    },
    {
      id: "dogovor-i-recenzije",
      title: "Dogovor i recenzije",
      blocks: [
        {
          list: [
            "Kad se dogovorite, obje strane u razgovoru mogu kliknuti „Dogovorili smo posao”. Kad potvrde obje strane, dogovor se više ne može povući.",
            "Recenziju može ostaviti samo neko ko je s osobom razgovarao preko stranice i potvrdio dogovor, i to tek 24 sata nakon potvrde.",
            "Svaka strana može ostaviti jednu recenziju po razgovoru, a ocijenjena osoba može jednom javno odgovoriti.",
            "Recenzija mora biti iskrena i odnositi se na stvarni posao. Nije dozvoljeno plaćati recenzije, tražiti ih zauzvrat, prijetiti lošom recenzijom ni pisati lažne recenzije.",
            "Recenzije se ne mogu obrisati. Ako recenzija krši ova pravila, prijavi je i pregledat ćemo je.",
          ],
        },
      ],
    },
    {
      id: "placanje",
      title: "Plaćanje i porezi",
      blocks: [
        "Cijenu, način i vrijeme plaćanja korisnici dogovaraju sami. Pripazi ne prima novac i ne naplaćuje proviziju.",
        "Ko nudi usluge sam odgovara za prijavu djelatnosti i plaćanje poreza prema propisima u Bosni i Hercegovini.",
      ],
    },
    {
      id: "odgovornost",
      title: "Odgovornost",
      blocks: [
        {
          list: [
            "Za oglas, poruke i obavljen posao odgovara korisnik koji ih je objavio, poslao ili obavio.",
            "Ocjene, Trust Score i bedž „Provjeren” pomažu u odluci, ali nisu garancija. Prije dogovora provjeri osobu i pročitaj [Savjete za sigurnost](/savjeti-za-sigurnost).",
            "Pripazi ne odgovara za štetu nastalu iz dogovora između korisnika, osim kad zakon određuje drugačije.",
            "Trudimo se da stranica radi bez prekida, ali to ne možemo garantovati.",
          ],
        },
      ],
    },
    {
      id: "krsenje-pravila",
      title: "Kršenje pravila",
      blocks: [
        "Sadržaj koji krši ova pravila možemo ukloniti bez najave. Račun koji ozbiljno ili više puta krši pravila možemo blokirati.",
        "Ako vidiš oglas, profil ili recenziju koja krši pravila, javi nam preko [kontakt forme](/kontakt?tema=prijava).",
      ],
    },
    {
      id: "sadrzaj",
      title: "Tvoj sadržaj",
      blocks: [
        "Tekstovi i slike koje objaviš ostaju tvoji. Objavom nam dozvoljavaš da ih prikazujemo na stranici dok su objavljeni.",
      ],
    },
    {
      id: "izmjene",
      title: "Izmjene pravila",
      blocks: [
        "Pravila možemo mijenjati kad se mijenja stranica. Datum posljednje izmjene piše na vrhu, a o važnim izmjenama obavijestit ćemo registrovane korisnike na stranici ili emailom.",
      ],
    },
    {
      id: "primjenjivo-pravo",
      title: "Primjenjivo pravo",
      blocks: ["Na ova pravila primjenjuje se pravo Bosne i Hercegovine."],
    },
    {
      id: "kontakt",
      title: "Kontakt",
      blocks: ["Pitanja o ovim pravilima pošalji preko [kontakt forme](/kontakt)."],
    },
  ],
};

const privacy: LegalDocument = {
  metaTitle: "Politika privatnosti",
  metaDescription:
    "Koje lične podatke Pripazi.ba prikuplja, zašto, šta je javno, koliko dugo ih čuvamo i kako možeš ostvariti svoja prava.",
  title: "Politika privatnosti",
  subtitle: "Koje podatke prikupljamo, šta je javno i kako ih možeš promijeniti ili obrisati.",
  updated: "2026-11-26",
  intro:
    "Ova politika objašnjava kako Pripazi.ba obrađuje lične podatke korisnika i posjetilaca, u skladu sa Zakonom o zaštiti ličnih podataka Bosne i Hercegovine i, za korisnike iz Evropske unije, Općom uredbom o zaštiti podataka (GDPR).",
  sections: [
    {
      id: "ko-obradjuje",
      title: "Ko obrađuje podatke",
      blocks: [
        "Voditelj obrade podataka je Pripazi.ba. Za sva pitanja o ličnim podacima piši nam preko [kontakt forme](/kontakt?tema=privatnost), uz temu „Lični podaci i privatnost”.",
      ],
    },
    {
      id: "podaci",
      title: "Koje podatke prikupljamo",
      blocks: [
        {
          list: [
            "**Račun:** email, ime, lozinka (čuvamo je samo u šifrovanom obliku), uloga (tražim, nudim ili oboje) te grad u BiH ili država u kojoj živiš.",
            "**Profil:** profilna slika, opis, jezici koje govoriš i broj telefona, ako ga upišeš.",
            "**Oglasi:** naslov, opis, grad, učestalost, cijena i slike.",
            "**Poruke i dogovori:** sadržaj poruka, vrijeme slanja i čitanja te potvrda dogovora.",
            "**Recenzije:** ocjena, tekst i odgovor na recenziju.",
            "**Kontakt forma:** ime, email, tema i poruka koju nam pošalješ.",
            "**Prijava preko Googlea:** ako je koristiš, od Googlea dobijamo ime, email i profilnu sliku. Javno prikazujemo samo ime i prvo slovo prezimena, a Google profilnu sliku ne koristimo.",
            "**Verifikacija:** ako zatražiš bedž „Provjeren”, sliku lične karte i selfie s ličnom kartom. Slike pregleda administrator i brišu se nakon pregleda.",
            "**Tehnički podaci:** IP adresa, vrsta preglednika i vrijeme pristupa, koje serveri bilježe radi sigurnosti i otklanjanja grešaka.",
          ],
        },
      ],
    },
    {
      id: "javno",
      title: "Šta je javno, a šta nije",
      blocks: [
        "**Javno:** ime, profilna slika, uloga, grad ili država, opis, jezici, bedževi, ocjene, Trust Score, oglasi sa slikama te recenzije s imenom i državom autora.",
        "**Nije javno:** email, broj telefona, lozinka i poruke. Poruke vide samo učesnici razgovora. Administrator ih može pogledati samo kad je to potrebno zbog prijave ili sigurnosti.",
        "Tačnu adresu ne tražimo i ne prikazujemo. Daj je osobi tek kad se dogovorite.",
      ],
    },
    {
      id: "zasto",
      title: "Zašto koristimo podatke",
      blocks: [
        {
          list: [
            "da napravimo i održavamo tvoj račun te omogućimo oglase, poruke, dogovore i recenzije (izvršenje ugovora, tj. ovih [Pravila korištenja](/pravila))",
            "da spriječimo prevare, spam i zloupotrebe, npr. ograničenjem broja poruka (legitimni interes)",
            "da ti pošaljemo emailove potrebne za račun, npr. potvrdu registracije i promjenu lozinke (izvršenje ugovora)",
            "da odgovorimo na poruku s kontakt forme (legitimni interes)",
            "kad to traži zakon (zakonska obaveza)",
          ],
        },
        "Podatke ne prodajemo i ne koristimo ih za reklame drugih firmi.",
      ],
    },
    {
      id: "kolacici",
      title: "Kolačići",
      blocks: [
        "Koristimo samo kolačiće koji su neophodni za prijavu, da stranica zapamti tvoju prijavu dok je ne odjaviš.",
        "Ne koristimo kolačiće za praćenje ni za reklame, pa zato nema ni obavijesti o kolačićima.",
      ],
    },
    {
      id: "partneri",
      title: "Ko još obrađuje podatke",
      blocks: [
        "Za rad stranice koristimo pružaoce usluga koji podatke obrađuju samo po našim uputama:",
        {
          list: [
            "**Supabase:** baza podataka, prijava korisnika, slike i emailovi za račun. Podaci se čuvaju na serverima u Irskoj (EU).",
            "**Vercel:** hosting stranice.",
            "**Google:** samo ako se prijaviš preko Google računa.",
          ],
        },
        "Neki od njih podatke mogu obrađivati i izvan EU (npr. u SAD-u), uz zaštitne mjere koje propisuje GDPR, kao što su standardne ugovorne klauzule.",
      ],
    },
    {
      id: "cuvanje",
      title: "Koliko dugo čuvamo podatke",
      blocks: [
        {
          list: [
            "Podatke računa i profila, oglase i poruke čuvamo dok imaš račun.",
            "Kad se račun obriše, brišu se i profil, oglasi, razgovori i recenzije povezane s njim.",
            "Slike lične karte i selfie brišu se odmah nakon pregleda.",
            "Poruke s kontakt forme čuvamo dok je potrebno da odgovorimo i riješimo upit.",
            "Tehničke zapise čuvamo samo kratko, radi sigurnosti.",
          ],
        },
      ],
    },
    {
      id: "prava",
      title: "Tvoja prava",
      blocks: [
        "Imaš pravo da:",
        {
          list: [
            "saznaš koje podatke o tebi imamo i dobiješ njihovu kopiju",
            "ispraviš netačne podatke (većinu možeš promijeniti u [uređivanju profila](/racun/profil))",
            "tražiš brisanje računa i podataka",
            "tražiš ograničenje obrade ili uložiš prigovor na obradu",
            "dobiješ svoje podatke u obliku koji možeš prenijeti drugom servisu",
          ],
        },
        "Zahtjev pošalji preko [kontakt forme](/kontakt?tema=privatnost), s emailom kojim se prijavljuješ na Pripazi. Odgovorit ćemo najkasnije u roku od 30 dana.",
        "Ako smatraš da podatke obrađujemo protivno zakonu, možeš se obratiti Agenciji za zaštitu ličnih podataka u Bosni i Hercegovini, a ako živiš u EU, i nadzornom tijelu za zaštitu podataka u svojoj državi.",
      ],
    },
    {
      id: "zastita",
      title: "Kako štitimo podatke",
      blocks: [
        "Veza sa stranicom je šifrovana (HTTPS), lozinke se čuvaju samo u šifrovanom obliku, a pravila u bazi podataka određuju ko šta smije vidjeti: svako vidi samo ono što smije.",
      ],
    },
    {
      id: "djeca",
      title: "Djeca",
      blocks: ["Pripazi je namijenjen osobama starijim od 18 godina. Ne prikupljamo svjesno podatke djece."],
    },
    {
      id: "izmjene",
      title: "Izmjene politike",
      blocks: [
        "Kad promijenimo ovu politiku, novi datum piše na vrhu. O važnim izmjenama obavijestit ćemo registrovane korisnike na stranici ili emailom.",
      ],
    },
  ],
};

export const bsInfo = {
  updated: (date: string) => `Posljednja izmjena: ${date}`,
  toc: "Sadržaj",

  about: {
    metaTitle: "O nama",
    metaDescription:
      "Pripazi spaja porodice u dijaspori s ljudima u BiH koji pripaze kuću, roditelje i ljubimce. Saznaj kako radimo i kako gradimo povjerenje.",
    title: "O nama",
    subtitle:
      "Pripazi spaja ljude koji žive daleko od kuće s ljudima u BiH koji mogu pripaziti ono što im je najvažnije.",
    why: {
      title: "Zašto Pripazi postoji",
      paragraphs: [
        "Mnoge porodice iz Bosne i Hercegovine žive u Njemačkoj, Austriji, Švedskoj, Americi i drugdje. Kuća ostaje prazna, roditelji su sami, a ljubimac čeka nekoga ko će ga prošetati. Kad si daleko, najteže je naći osobu kojoj možeš vjerovati.",
        "U svakom gradu ima pouzdanih ljudi koji imaju vremena i žele raditi. Pripazi ih okuplja na jednom mjestu: s profilima, stvarnim recenzijama i porukama preko stranice.",
      ],
    },
    services: {
      title: "Šta možeš naći",
      text: "Oglasi su podijeljeni u četiri kategorije. Ko treba pomoć objavljuje oglas „Tražim”, a ko nudi usluge oglas „Nudim”.",
    },
    trust: {
      title: "Kako gradimo povjerenje",
      items: [
        {
          icon: "reviews",
          title: "Samo stvarne recenzije",
          text: "Recenziju može ostaviti samo neko ko se s osobom dogovorio preko stranice, i to tek 24 sata nakon što obje strane potvrde dogovor.",
        },
        {
          icon: "score",
          title: "Trust Score",
          text: "Broj od 0 do 100 koji se računa iz ocjena, broja recenzija, potvrđenih podataka i starosti profila.",
        },
        {
          icon: "badge",
          title: "Bedž „Provjeren”",
          text: "Dobija ga osoba kojoj smo ručno pregledali ličnu kartu.",
        },
        {
          icon: "privacy",
          title: "Privatan kontakt",
          text: "Broj telefona i tačna adresa se ne prikazuju javno. Dopisivanje ide preko poruka na stranici.",
        },
      ] satisfies { icon: TrustIcon; title: string; text: string }[],
    },
    not: {
      title: "Šta Pripazi nije",
      items: [
        "Ne učestvujemo u plaćanju. Cijenu i način plaćanja dogovaraš direktno s osobom.",
        "Nismo agencija i ne zapošljavamo ljude koji nude usluge. Svako odgovara za svoj oglas i svoj rad.",
        "Ne nudimo medicinsku njegu. Briga o roditeljima znači društvo, kupovinu, pratnju i pomoć u kući.",
      ],
    },
    free: {
      title: "Besplatno",
      text: "Registracija, objava oglasa i poruke su besplatni.",
    },
    cta: {
      title: "Pronađi pomoć u svom gradu",
      text: "Pogledaj ko nudi usluge u tvom kraju ili objavi oglas za dvije minute.",
      find: "Pronađi pomoć",
      post: "Objavi oglas",
    },
  },

  safety: {
    metaTitle: "Savjeti za sigurnost",
    metaDescription:
      "Kako sigurno dogovoriti čuvanje kuće, brigu o roditeljima ili čuvanje ljubimca: upoznavanje, plaćanje, ključevi i znakovi upozorenja.",
    title: "Savjeti za sigurnost",
    subtitle: "Većina dogovora prođe bez problema. Ovih nekoliko navika pomaže da tako i ostane.",
    groups: [
      {
        id: "prije-dogovora",
        icon: "search",
        title: "Prije dogovora",
        tips: [
          "Pogledaj profil: recenzije, Trust Score, bedž „Provjeren” i koliko dugo osoba koristi stranicu.",
          "Pitaj za iskustvo i slične poslove koje je osoba već radila.",
          "Dopisuj se preko poruka na Pripazi, da sve ostane zabilježeno.",
          "Ako živiš u inostranstvu, prije prvog posla dogovori video poziv.",
        ],
      },
      {
        id: "upoznavanje",
        icon: "meet",
        title: "Upoznavanje",
        tips: [
          "Prvi susret dogovori na javnom mjestu ili uz nekoga od porodice ili komšija.",
          "Ako ne možeš doći, zamoli rodbinu ili komšiju da upozna osobu umjesto tebe.",
          "Za prvi posao dogovorite kraći probni period.",
        ],
      },
      {
        id: "placanje",
        icon: "money",
        title: "Plaćanje",
        tips: [
          "Ne plaćaj unaprijed nekome koga ne poznaješ.",
          "Plati po obavljenom poslu ili u dijelovima koje unaprijed dogovorite.",
          "Za veće poslove zapišite dogovor: šta se radi, do kada i za koju cijenu.",
          "Za materijal koji osoba kupuje umjesto tebe traži račun ili sliku računa.",
          "Pripazi ne učestvuje u plaćanju i nikad ti neće tražiti uplatu ni lozinku.",
        ],
      },
      {
        id: "kuca-i-kljucevi",
        icon: "key",
        title: "Kuća i ključevi",
        tips: [
          "Tačnu adresu i ključeve daj tek kad se dogovorite.",
          "Napravi kratku listu šta treba uraditi pri svakom obilasku.",
          "Traži slike ili kratak video poslije obilaska.",
          "Dokumente, nakit i novac skloni ili zaključaj.",
          "Dogovorite koga osoba zove ako nešto hitno iskrsne, npr. komšiju ili majstora.",
        ],
      },
      {
        id: "roditelji",
        icon: "parents",
        title: "Briga o roditeljima",
        tips: [
          "Pripazi nije za medicinsku njegu. Za lijekove, previjanje i terapije obrati se domu zdravlja (kućna njega i patronaža).",
          "Upoznajte osobu zajedno s roditeljem i pitajte ga za mišljenje.",
          "Dogovorite redovno javljanje, npr. poruku ili poziv poslije svake posjete.",
          "Roditelji ne bi trebali davati PIN kartice ni novac na čuvanje, niti potpisivati papire na nečiji zahtjev.",
          "Povremeno nazovi roditelje i pitaj ih jesu li zadovoljni.",
        ],
      },
      {
        id: "ljubimci",
        icon: "pets",
        title: "Ljubimci",
        tips: [
          "Neka se ljubimac i osoba upoznaju prije prvog čuvanja.",
          "Ostavi broj veterinara, dovoljno hrane i upute za lijekove, ako ih ljubimac pije.",
          "Dogovorite šta osoba radi ako se ljubimac razboli ili pobjegne.",
        ],
      },
      {
        id: "znakovi-upozorenja",
        icon: "warning",
        title: "Znakovi upozorenja",
        intro: "Zastani i dobro provjeri ako osoba:",
        tips: [
          "traži novac unaprijed i požuruje te",
          "nudi cijenu mnogo nižu od drugih, bez jasnog razloga",
          "odmah želi preći na drugu aplikaciju, prije nego što ste se upoznali",
          "traži kopiju lične karte, podatke kartice ili šifre",
          "priča jedno, a na profilu ili u oglasu piše drugo",
        ],
      },
    ] satisfies TipGroup[],
    help: {
      title: "Ako nešto nije u redu",
      tips: [
        "Prekini kontakt i ne šalji novac.",
        "Prijavi oglas ili profil dugmetom „Prijavi”, ili nam piši preko [kontakt forme](/kontakt?tema=prijava).",
        "U hitnom slučaju zovi policiju na **122** ili hitnu pomoć na **124**.",
      ],
      cta: "Prijavi problem",
    },
  },

  rules,
  privacy,

  contact: {
    metaTitle: "Kontakt",
    metaDescription:
      "Pošalji pitanje, prijavi oglas ili korisnika, ili nam piši o ličnim podacima. Odgovaramo na email koji upišeš.",
    title: "Kontakt",
    subtitle: "Piši nam ako imaš pitanje, problem s računom ili želiš prijaviti oglas, profil ili recenziju.",
    formTitle: "Pošalji poruku",
    formHint: "Pitanje o nekom oglasu? Piši direktno osobi, dugmetom „Pošalji poruku” na oglasu.",
    fields: {
      name: "Ime",
      namePlaceholder: "npr. Amra H.",
      email: "Email",
      emailPlaceholder: "ime@primjer.com",
      emailHint: "Na ovaj email ti odgovaramo.",
      topic: "Tema",
      topicPlaceholder: "Izaberi temu",
      message: "Poruka",
      messagePlaceholder: "Napiši šta te zanima ili šta se desilo…",
      chars: (n: number, max: number) => `${n}/${max}`,
    },
    topics: {
      pitanje: "Pitanje o stranici",
      racun: "Problem s računom",
      prijava: "Prijava oglasa, profila ili recenzije",
      privatnost: "Lični podaci i privatnost",
      saradnja: "Saradnja i reklame",
      ostalo: "Ostalo",
    } satisfies Record<ContactTopic, string>,
    reportedPage: "Prijava se odnosi na:",
    privacyNote: "Podatke iz forme koristimo samo da odgovorimo na poruku. Više u [Politici privatnosti](/privatnost).",
    submit: "Pošalji poruku",
    sent: {
      title: "Poruka je poslana",
      text: "Hvala! Odgovor šaljemo na adresu",
      again: "Pošalji još jednu poruku",
    },
    errors: {
      name: "Upiši ime (2 do 80 znakova).",
      email: "Email adresa nije ispravna.",
      topic: "Izaberi temu.",
      messageShort: "Poruka treba imati najmanje 10 znakova.",
      messageLong: "Poruka je preduga.",
      rateLimit: "Poslano je previše poruka. Pokušaj ponovo za sat vremena.",
      generic: "Poruka nije poslana. Pokušaj ponovo.",
    },
    helpLabel: "Druge mogućnosti",
    help: [
      {
        icon: "message",
        title: "Pitanje o oglasu ili usluzi",
        text: "Piši direktno osobi preko oglasa. Za to treba prijava, a telefon i adresa ostaju privatni.",
      },
      {
        icon: "report",
        title: "Prijava oglasa, profila ili recenzije",
        text: "Klikni „Prijavi” na oglasu ili profilu, ili ovdje izaberi temu „Prijava” i napiši o čemu je riječ.",
      },
      {
        icon: "emergency",
        title: "Hitan slučaj",
        text: "Zovi policiju na **122** ili hitnu pomoć na **124**.",
      },
      {
        icon: "safety",
        title: "Prije dogovora",
        text: "Pročitaj [Savjete za sigurnost](/savjeti-za-sigurnost): upoznavanje, plaćanje i znakovi upozorenja.",
      },
    ] satisfies { icon: "message" | "report" | "emergency" | "safety"; title: string; text: string }[],
  },
};
