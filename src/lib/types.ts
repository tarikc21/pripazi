export type ListingType = "trazim" | "nudim";
export type UserRole = "trazim" | "nudim" | "oboje";
export type Frequency = "jednom" | "sedmicno" | "mjesecno" | "po_dogovoru";
export type Currency = "KM" | "EUR";
export type ListingStatus = "aktivan" | "pauziran" | "obrisan";

export type CategoryIcon = "home" | "heart-handshake" | "paw-print" | "wrench";

export interface Category {
  id: number;
  slug: string;
  name: string;
  /** Kratak opis za karticu kategorije */
  description: string;
  icon: CategoryIcon;
  sortOrder: number;
}

export interface City {
  slug: string;
  name: string;
  /** Lokativ za SEO naslove, npr. „u Bihaću" */
  locative: string;
}

export interface Profile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  /** slug grada u BiH (ako živi u BiH) */
  city: string | null;
  /** ISO kod države, npr. "BA", "DE", "AT", "US" */
  country: string;
  bio: string;
  languages: string[];
  idVerified: boolean;
  phoneVerified: boolean;
  emailVerified: boolean;
  createdAt: string;
  ratingAvg: number;
  ratingCount: number;
  confirmedReports: number;
  /** Primjer podatak (seed), dok ne dođu pravi korisnici */
  isExample: boolean;
}

export interface Listing {
  id: number;
  slug: string;
  userId: string;
  type: ListingType;
  categorySlug: string;
  title: string;
  description: string;
  city: string;
  frequency: Frequency;
  priceMin: number | null;
  priceMax: number | null;
  currency: Currency;
  images: string[];
  status: ListingStatus;
  isFeatured: boolean;
  createdAt: string;
  isExample: boolean;
}

export interface ListingWithAuthor extends Listing {
  author: Profile;
  category: Category;
  cityName: string;
}

export interface ProviderSummary {
  profile: Profile;
  trustScore: number;
  cityName: string;
  categories: Category[];
  priceFrom: number | null;
  currency: Currency;
  coverImage: string;
  listingSlug: string | null;
}
