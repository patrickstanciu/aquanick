export interface Category {
  slug: string;
  name: string;
  /** Slug of the parent category; null for a top-level category. */
  parent: string | null;
  /** Position among its siblings (1, 2, 3…). */
  order: number;
  description: string;
  image: string | null;
}

export interface Variant {
  name: string;
  price: number | null;
}

export interface Product {
  /** Stable id; the URL slug at creation time. */
  id: string;
  slug: string;
  name: string;
  category: string;
  /** Price in lei; with variants, the lowest variant price. Null = „Preț în magazin”. */
  price: number | null;
  variants: Variant[];
  /** One-line summary shown on the product card and at the top of the product page. */
  summary: string;
  /** Plain text: paragraphs separated by a blank line, list items starting with "- ". */
  description: string;
  /** Paths under /img/produse (imported) or /media/produse (uploaded from the panel). */
  images: string[];
  inStock: boolean;
  /** Hidden products don't show on the site but stay in the panel. */
  visible: boolean;
  /** Shown in „Recomandate” on the home page. */
  featured: boolean;
  /** Short label on the card, e.g. „Nou”, „Stoc nou”, „Rar”. */
  badge: string;
  /** Id in the old WooCommerce shop, for reference. */
  wooId?: number;
  updatedAt: string;
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

export type ReservationStatus = 'noua' | 'confirmata' | 'ridicata' | 'anulata';

export interface ReservationLine {
  productId: string;
  name: string;
  variant: string;
  qty: number;
  /** Unit price at the time of the reservation; null = price set in the shop. */
  price: number | null;
}

export interface Reservation {
  id: string;
  createdAt: string;
  status: ReservationStatus;
  name: string;
  phone: string;
  email: string;
  message: string;
  lines: ReservationLine[];
  /** Notes from the shop, visible only in the panel. */
  note: string;
}

export interface Post {
  id: string;
  date: string;
  title: string;
  text: string;
  image: string | null;
  /** Optional product linked from the post. */
  productId: string;
  visible: boolean;
}

export interface Settings {
  phone: string;
  email: string;
  address: string;
  area: string;
  hours: string;
  instagram: string;
  facebook: string;
  /** Hours a reservation is kept in the shop. */
  holdHours: number;
  announcement: { on: boolean; text: string };
}
