import type { Product, ProductSpecs, SpecGroup, SpecValue, CategorySlug } from "./types";
import vehicles from "./vehicles.json";

/**
 * Demo lineup: the most popular US models of BMW, Mercedes-Benz, Audi and Lexus.
 *
 * Source of truth is ./vehicles.json. It keeps the research sources and notes for
 * every model. Any number that could not be confirmed is null in the JSON:
 *   - a null trim price shows as "Contact us for pricing" (price 0);
 *   - a null spec shows as "—" in the comparison table.
 * Brand and model names are trademarks of their owners. This is a demo template.
 */

type Trim = { name: string; msrpUSD: number | null };
type VehicleSpecs = {
  engine?: (string | null)[];
  horsepower?: (number | null)[];
  torqueLbFt?: (number | null)[];
  zeroTo60Sec?: (number | null)[];
  drivetrain?: (string | null)[];
  transmission?: (string | null)[];
  mpgCityHwyComb?: (string | null)[];
  mpgeComb?: (number | null)[];
  epaRangeMiles?: (number | null)[];
  seats?: number | null;
  cargoCuFt?: number | null;
};
export type VehicleRecord = {
  slug: string;
  name: string;
  modelYear: number;
  category: CategorySlug;
  tag: string;
  status: "IN_STOCK" | "COMING_SOON";
  description: string;
  trims: Trim[];
  features: string[];
  specs: VehicleSpecs;
  colors: { name: string; hex: string }[];
  images?: string[];
  featured?: boolean;
  sources?: string[];
  notes?: string;
};

export const VEHICLES = vehicles as unknown as VehicleRecord[];

export const PRICE_NOTE =
  "Sample data for a demo template, compiled from public sources in December 2026. MSRP excludes destination and handling, taxes, title, license, registration and dealer fees. The dealer sets the actual price. EPA estimates: actual mileage will vary. “—” means not confirmed.";

const DASH = "—";
const fmt = (v: string | number | null | undefined, suffix = ""): SpecValue =>
  v === null || v === undefined || v === "" ? DASH : `${typeof v === "number" ? v.toLocaleString("en-US") : v}${suffix}`;

/** Build one comparison row per spec; skip rows where no trim has a value. */
function row(label: string, values: (string | number | null | undefined)[], suffix = "") {
  if (!values.some((v) => v !== null && v !== undefined && v !== "")) return null;
  return { label, values: values.map((v) => fmt(v, suffix)) };
}

function buildSpecs(v: VehicleRecord): ProductSpecs {
  const n = v.trims.length;
  const per = <T,>(arr: (T | null)[] | undefined) => Array.from({ length: n }, (_, i) => arr?.[i] ?? null);
  const all = <T,>(x: T | null | undefined) => Array.from({ length: n }, () => x ?? null);
  const s = v.specs ?? {};

  const groups: SpecGroup[] = [
    {
      title: "Performance",
      rows: [
        row("Engine / motor", per(s.engine)),
        row("Horsepower", per(s.horsepower), " hp"),
        row("Torque", per(s.torqueLbFt), " lb-ft"),
        row("0–60 mph", per(s.zeroTo60Sec), " sec"),
        row("Drivetrain", per(s.drivetrain)),
        row("Transmission", per(s.transmission)),
      ].filter((r): r is NonNullable<typeof r> => r !== null),
    },
    {
      title: "Efficiency (EPA estimates)",
      rows: [
        row("MPG city / hwy / combined", per(s.mpgCityHwyComb)),
        row("MPGe combined", per(s.mpgeComb)),
        row("Electric range", per(s.epaRangeMiles), " mi"),
      ].filter((r): r is NonNullable<typeof r> => r !== null),
    },
    {
      title: "Space",
      rows: [row("Seats", all(s.seats)), row("Cargo space", all(s.cargoCuFt), " cu ft")].filter(
        (r): r is NonNullable<typeof r> => r !== null,
      ),
    },
  ].filter((g) => g.rows.length > 0);

  return {
    comparison: {
      columns: v.trims.map((t) => ({ name: t.name, ...(t.msrpUSD ? { price: t.msrpUSD } : {}) })), // no price key = unconfirmed
      groups,
      note: PRICE_NOTE,
    },
    colors: v.colors.map((c) => ({ name: c.name, hex: c.hex })),
    announcement: {
      enabled: true,
      phrases: [
        `${v.modelYear} ${v.name}`,
        "Book a test drive online",
        "Ask about lease and finance offers",
        "Trade-ins welcome",
      ],
    },
  };
}

/** Per-car comparison matrix + colors, keyed by slug (seeded into Product.specs). */
export const productSpecs: Record<string, ProductSpecs> = Object.fromEntries(
  VEHICLES.map((v) => [v.slug, buildSpecs(v)]),
);

export const products: Product[] = VEHICLES.map((v, order) => {
  const prices = v.trims.map((t) => t.msrpUSD ?? 0);
  const known = prices.filter((p) => p > 0);
  return {
    slug: v.slug,
    name: v.name,
    category: v.category,
    tag: v.tag,
    desc: v.description,
    features: v.features,
    variants: v.trims.map((t) => ({ name: t.name, price: t.msrpUSD ?? 0 })),
    startPrice: known.length ? Math.min(...known) : 0,
    featured: v.featured ?? false,
    order,
    status: v.status,
    images: v.images ?? [],
    blur: [],
    brochure: null,
    specs: productSpecs[v.slug],
  };
});
