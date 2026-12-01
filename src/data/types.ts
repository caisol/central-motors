import type { ThemeId } from "@/lib/themes";
/** One category per brand. */
export type CategorySlug = "bmw" | "mercedes-benz" | "audi" | "lexus";

export type Variant = { name: string; price: number };

/* ── Flexible per-car specs (variant comparison + colors) ─────────
   Stored as JSON on Product.specs and managed from the admin panel.
   Every part is optional so each car can show only what it has.   */

/** One column of the comparison table (usually a variant). */
export type SpecColumn = {
  name: string; // trim, e.g. "X3 30 xDrive"
  price?: number; // shown under the column header
  discontinued?: boolean; // renders a badge and dims the column
};

/** true = ✓, false = ✗, string = free text (e.g. "1.5L Hybrid"), null = not applicable. */
export type SpecValue = boolean | string | null;

export type SpecRow = { label: string; values: SpecValue[] };

/** A titled group of rows, e.g. "Safety", "Comfort & Convenience". */
export type SpecGroup = { title: string; rows: SpecRow[] };

export type ProductColor = {
  name: string; // paint, e.g. "Alpine White"
  hex: string; // body color swatch
  roofHex?: string; // set for two-tone (roof color)
  images?: string[]; // photos of the car in this color (shown in the gallery)
  discontinued?: boolean;
};

export type ProductSpecs = {
  comparison?: { columns: SpecColumn[]; groups: SpecGroup[]; note?: string };
  colors?: ProductColor[];
  /** Scrolling announcement banner on the car's page. Absent = shown with auto-generated text. */
  announcement?: { enabled: boolean; phrases: string[] };
  /** Spotlight treatment on listing cards (badge + accent ring). Absent = off. */
  highlight?: { enabled: boolean; label: string };
};

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  desc: string;
  tag: string; // body style, e.g. "Compact SUV"
  /** Short highlight labels shown on the car page. */
  features: string[];
  variants: Variant[];
  startPrice: number;
  featured: boolean;
  order: number;
  /** Real image paths under /images/products/<slug>/… (optional; falls back to branded well). */
  images?: string[];
  /** Tiny base64 blur placeholders, aligned 1:1 with images[]. */
  blur?: string[];
  brochure?: string | null;
  /** IN_STOCK | COMING_SOON | DISCONTINUED */
  status?: string;
  /** Flexible per-car comparison matrix + colors (admin-managed). */
  specs?: ProductSpecs | null;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  glyph: string;
  blurb: string;
};

export type TeamMember = {
  name: string;
  title: string;
  group: "Top Management" | "General Managers" | "Managers";
  phone: string;
};

export type NewsPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string;
  image?: string | null;
};

export type Job = {
  slug: string;
  title: string;
  location: string;
  type: string;
  description: string;
};

export type Settings = {
  siteName: string;
  tagline: string;
  address: string;
  /** Main public number. */
  phone: string;
  uan: string;
  tel: string;
  /** Kept for schema compatibility; US numbers are shown exactly as stored. */
  telType: "ptcl" | "phone";
  fax: string;
  email: string;
  email2?: string;
  servicePhone: string;
  warrantyPhone: string;
  facebook: string;
  instagram: string;
  youtube: string;
  /** Default colour theme (Admin → Settings → Appearance). Visitors can override it with ?theme=. */
  theme: ThemeId;
  /** Show the floating theme switcher on the public site. */
  themeSwitcher: boolean;
};
