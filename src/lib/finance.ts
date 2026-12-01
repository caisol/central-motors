/**
 * US payment estimates for the car page: Cash, Finance (retail installment) and Lease.
 * Pure functions, no I/O, so they run in the browser and are easy to test.
 *
 * All money values are US dollars. Rates are percentages (6.5 = 6.5 %).
 * These are ESTIMATES for a demo template, not an offer of credit or a lease.
 */

export type CashInput = {
  price: number; // vehicle price (MSRP of the chosen trim)
  destination: number; // destination & handling
  docFee: number; // dealer documentation fee
  taxRatePct: number; // state + local sales tax
  tradeIn: number; // trade-in value (equity)
  tradeInTaxCredit: boolean; // most states tax price minus trade-in
};

export type CashResult = {
  subtotal: number; // price + destination + doc fee
  taxableAmount: number;
  tax: number;
  tradeIn: number;
  total: number; // amount due
};

export function cash(i: CashInput): CashResult {
  const subtotal = i.price + i.destination + i.docFee;
  const taxableAmount = Math.max(0, subtotal - (i.tradeInTaxCredit ? i.tradeIn : 0));
  const tax = taxableAmount * (i.taxRatePct / 100);
  const total = Math.max(0, subtotal + tax - i.tradeIn);
  return { subtotal, taxableAmount, tax, tradeIn: i.tradeIn, total };
}

export type LoanInput = CashInput & {
  down: number; // cash down payment
  aprPct: number;
  termMonths: number;
};

export type LoanResult = CashResult & {
  amountFinanced: number;
  monthly: number;
  payments: number;
  totalOfPayments: number;
  financeCharge: number; // total interest
  totalCost: number; // down + trade-in + total of payments
};

/** Standard amortised payment: P·r / (1 − (1 + r)^−n), r = APR / 12. */
export function amortizedPayment(principal: number, aprPct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = aprPct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** Retail installment contract: taxes and fees are rolled into the loan. */
export function loan(i: LoanInput): LoanResult {
  const c = cash(i);
  const amountFinanced = Math.max(0, c.total - i.down);
  const monthly = amortizedPayment(amountFinanced, i.aprPct, i.termMonths);
  const totalOfPayments = monthly * i.termMonths;
  return {
    ...c,
    amountFinanced,
    monthly,
    payments: i.termMonths,
    totalOfPayments,
    financeCharge: Math.max(0, totalOfPayments - amountFinanced),
    totalCost: i.down + i.tradeIn + totalOfPayments,
  };
}

export type LeaseInput = {
  msrp: number; // residual is a % of MSRP
  sellingPrice: number; // agreed price (gross cap cost before fees)
  destination: number;
  docFee: number; // capitalised (rolled into the lease)
  acquisitionFee: number; // paid at signing
  capReduction: number; // cash down
  tradeIn: number; // also reduces the cap cost
  residualPct: number; // e.g. 58 = 58 % of MSRP at lease end
  moneyFactor: number; // e.g. 0.00250 (≈ 6.0 % APR)
  termMonths: number;
  taxRatePct: number; // taxed on each monthly payment (most states)
};

export type LeaseResult = {
  grossCapCost: number;
  adjustedCapCost: number;
  residualValue: number;
  depreciation: number; // per month
  rentCharge: number; // per month
  basePayment: number;
  monthlyTax: number;
  monthly: number; // base + tax
  dueAtSigning: number; // cap reduction + first month + acquisition fee
  payments: number;
  totalOfPayments: number;
  aprEquivalentPct: number; // money factor × 2400
};

/**
 * Standard US lease: depreciation fee + rent charge, sales tax on each payment.
 *   depreciation = (adjusted cap cost − residual) / term
 *   rent charge  = (adjusted cap cost + residual) × money factor
 */
export function lease(i: LeaseInput): LeaseResult {
  const msrpWithDest = i.msrp + i.destination;
  const grossCapCost = i.sellingPrice + i.destination + i.docFee;
  const adjustedCapCost = Math.max(0, grossCapCost - i.capReduction - i.tradeIn);
  const residualValue = msrpWithDest * (i.residualPct / 100);
  const depreciation = Math.max(0, adjustedCapCost - residualValue) / i.termMonths;
  const rentCharge = (adjustedCapCost + residualValue) * i.moneyFactor;
  const basePayment = depreciation + rentCharge;
  const monthlyTax = basePayment * (i.taxRatePct / 100);
  const monthly = basePayment + monthlyTax;
  return {
    grossCapCost,
    adjustedCapCost,
    residualValue,
    depreciation,
    rentCharge,
    basePayment,
    monthlyTax,
    monthly,
    dueAtSigning: i.capReduction + monthly + i.acquisitionFee,
    payments: i.termMonths,
    // First payment is collected at signing, so the remaining payments are term − 1.
    totalOfPayments: monthly * i.termMonths,
    aprEquivalentPct: i.moneyFactor * 2400,
  };
}

export const usd = (n: number, cents = false) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
