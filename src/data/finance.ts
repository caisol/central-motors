/**
 * US defaults for the Cash / Finance / Lease estimator (car pages + /financing).
 *
 * Every number here is an ILLUSTRATIVE ESTIMATE for a demo template, researched late 2026.
 * A real dealer must replace them with their lender's current programs and their state's
 * tax and doc-fee rules before going live. Sources are noted next to each value.
 */

export type Mode = "cash" | "finance" | "lease";

/** As-of date shown in the fine print. Update it whenever the numbers change. */
const AS_OF = "December 2026";

export type BrandFinance = {
  label: string;
  destination: number; // destination & delivery charge, model year 2027
  acquisitionFee: number; // lease bank fee, paid at signing
  dispositionFee: number; // lease-end fee if you return the car
  residual36Pct: number; // residual % of MSRP at 36 months / 10,000 mi a year
  moneyFactor: number; // lease rent rate (× 2400 ≈ APR)
};

/**
 * Keys are category slugs (one category per brand).
 * - Destination: BMW $1,450 (X5 press release), Mercedes $1,450 (2027 GLC EV; gas models not
 *   published), Audi $1,295 (2027 lineup, Audi of America), Lexus $1,550 (2027 RX).
 * - Acquisition fee: Mercedes $795 (mbusa.com offers). BMW $925, Audi $895, Lexus $895 come
 *   from dealer pages, not the brand.
 * - Residual / money factor: derived from current national lease offers; not published averages.
 */
export const BRAND_FINANCE: Record<string, BrandFinance> & { default: BrandFinance } = {
  bmw: { label: "BMW", destination: 1450, acquisitionFee: 925, dispositionFee: 495, residual36Pct: 56, moneyFactor: 0.0018 },
  "mercedes-benz": { label: "Mercedes-Benz", destination: 1450, acquisitionFee: 795, dispositionFee: 595, residual36Pct: 58, moneyFactor: 0.002 },
  audi: { label: "Audi", destination: 1295, acquisitionFee: 895, dispositionFee: 495, residual36Pct: 57, moneyFactor: 0.002 },
  lexus: { label: "Lexus", destination: 1550, acquisitionFee: 895, dispositionFee: 350, residual36Pct: 60, moneyFactor: 0.0021 },
  default: { label: "brand", destination: 1400, acquisitionFee: 895, dispositionFee: 495, residual36Pct: 58, moneyFactor: 0.002 },
};

/** New-car APR by credit tier. Experian State of the Automotive Finance Market, Q2 2026. */
export type CreditTier = { id: string; label: string; range: string; aprPct: number };
export const CREDIT_TIERS: CreditTier[] = [
  { id: "super", label: "Excellent", range: "781–850", aprPct: 4.41 },
  { id: "prime", label: "Good", range: "661–780", aprPct: 6.15 },
  { id: "near", label: "Fair", range: "601–660", aprPct: 9.71 },
  { id: "sub", label: "Building credit", range: "501–600", aprPct: 13.52 },
];

/**
 * Residual for another term or mileage, from the 36-month / 10k-mile base.
 * No official table exists; these steps are a common rule of thumb (illustrative):
 * about −1 point per 3 months longer, and fewer points for more miles.
 */
const MILES_ADJ: Record<number, number> = { 7500: 1, 10000: 0, 12000: -1, 15000: -3 };
export function residualFor(base36Pct: number, termMonths: number, milesPerYear: number): number {
  const termAdj = -(termMonths - 36) / 3;
  const pct = base36Pct + termAdj + (MILES_ADJ[milesPerYear] ?? 0);
  return Math.round(Math.min(75, Math.max(35, pct)) * 10) / 10;
}

type FinePrint = Record<string, string | number>;

export const FINANCE = {
  asOf: AS_OF,
  /** Population-weighted average state + local sales tax, Tax Foundation, July 1, 2026. */
  salesTaxPct: 7.53,
  /** Dealer documentation fee. Varies by state (CA caps it at $85, NY at $175). Illustrative. */
  docFee: 499,
  loan: {
    downPct: 10,
    termMonths: 72, // US averages: 69.5 mo (Experian Q2 2026), 70.5 mo (Edmunds Q3 2026)
    terms: [36, 48, 60, 72, 84],
  },
  lease: {
    termMonths: 36, // all current Mercedes-Benz national offers are 36 months
    milesPerYear: 10000,
    capReduction: 3000,
    terms: [24, 36, 39, 42, 48],
    miles: [7500, 10000, 12000, 15000],
    excessPerMile: 0.25, // Mercedes-Benz offers; the Fed cites 10–25¢ or more
  },

  /* Fine print. Reg Z §1026.24(d) (credit) and Reg M §1013.7(d) (lease) require these terms
   * next to any advertised payment. The price stays the most prominent amount (FTC staff FAQ). */
  disclaimer: {
    cash: (v: FinePrint) =>
      `Estimated total only. Not an offer to sell. Includes the ${v.name} (${v.trim}) price of ${v.price}, ` +
      `${v.destination} estimated destination, an estimated ${v.docFee} dealer documentation fee and estimated sales tax. ` +
      `Title, registration and other government fees are extra and depend on your state and county. ` +
      `Price excludes optional products and accessories. Illustrative figures as of ${v.asOf}. See dealer for final pricing.`,
    finance: (v: FinePrint) =>
      `Estimate only. Not an offer of credit or a guarantee of terms. Example: ${v.term} monthly payments of ${v.monthlyLoan} ` +
      `at ${v.apr}% APR with ${v.down} down. Amount financed ${v.amountFinanced}; total of payments ${v.totalOfPayments}. ` +
      `Based on a price of ${v.price} plus ${v.destination} estimated destination, an estimated ${v.docFee} dealer documentation fee ` +
      `and estimated sales tax. Title and registration fees are extra. The APR is an assumption, not a lender quote. ` +
      `Actual APR, payment and taxes depend on credit approval, your state of registration and the final vehicle price. ` +
      `Illustrative figures as of ${v.asOf}.`,
    lease: (v: FinePrint) =>
      `Lease estimate only. Not an offer to lease or of credit. Closed-end lease example: ${v.leaseTerm} monthly payments of ` +
      `${v.monthlyLease} (includes estimated tax). ${v.dueAtSigning} total due at signing: first month's payment, cash down ` +
      `and an estimated ${v.acquisitionFee} acquisition fee. No security deposit. Title and registration fees are extra. ` +
      `${v.miles} miles a year; you pay ${v.excess} per mile over that, excess wear, and an estimated ${v.disposition} ` +
      `disposition fee at lease end if applicable. Some states collect tax on the full lease up front. ` +
      `Subject to credit approval; not all customers will qualify. Illustrative figures as of ${v.asOf}.`,
  } satisfies Record<Mode, (v: FinePrint) => string>,

  pageDisclaimer:
    "This is a demonstration website. Vehicles, prices, rates and payments are illustrative estimates and are not offers " +
    "of sale, lease or credit. Rates are based on published US averages (Experian, Edmunds) and current brand lease " +
    `offers as of ${AS_OF}. Your dealer and lender set the actual terms.`,
};
