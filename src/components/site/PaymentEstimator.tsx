"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cash, lease, loan, usd } from "@/lib/finance";
import { BRAND_FINANCE, CREDIT_TIERS, FINANCE, residualFor, type Mode } from "@/data/finance";
import { cn } from "@/lib/utils";

type Trim = { name: string; price: number };

const MODES: { id: Mode; label: string }[] = [
  { id: "cash", label: "Cash" },
  { id: "finance", label: "Finance" },
  { id: "lease", label: "Lease" },
];

/**
 * Cash / Finance / Lease payment estimator for one car (US only).
 * Every figure is an estimate built from src/data/finance.ts; the fine print
 * carries the disclosures US credit and lease advertising rules ask for.
 */
export default function PaymentEstimator({
  name,
  brand,
  trims,
}: {
  name: string;
  brand: string; // category slug: bmw | mercedes-benz | audi | lexus
  trims: Trim[];
}) {
  const b = BRAND_FINANCE[brand] ?? BRAND_FINANCE.default;
  const priced = trims.map((t, i) => ({ ...t, i })).filter((t) => t.price > 0);

  const [mode, setMode] = useState<Mode>("finance");
  const [trimIdx, setTrimIdx] = useState(priced[0]?.i ?? 0);
  const [tradeIn, setTradeIn] = useState(0);
  const [taxRate, setTaxRate] = useState(FINANCE.salesTaxPct);
  // finance
  const [downPct, setDownPct] = useState(FINANCE.loan.downPct);
  const [term, setTerm] = useState(FINANCE.loan.termMonths);
  const [tier, setTier] = useState(CREDIT_TIERS[0].id);
  const [aprEdit, setAprEdit] = useState<number | null>(null);
  // lease
  const [leaseTerm, setLeaseTerm] = useState(FINANCE.lease.termMonths);
  const [miles, setMiles] = useState(FINANCE.lease.milesPerYear);
  const [leaseDown, setLeaseDown] = useState(FINANCE.lease.capReduction);

  const tierObj = CREDIT_TIERS.find((t) => t.id === tier) ?? CREDIT_TIERS[0];
  const apr = aprEdit ?? tierObj.aprPct;
  const price = trims[trimIdx]?.price ?? 0;

  const base = (p: number) => ({
    price: p,
    destination: b.destination,
    docFee: FINANCE.docFee,
    taxRatePct: taxRate,
    tradeIn,
    tradeInTaxCredit: true,
  });

  const calc = useMemo(() => {
    const c = cash(base(price));
    const down = Math.round((price * downPct) / 100);
    const l = loan({ ...base(price), down, aprPct: apr, termMonths: term });
    const residualPct = residualFor(b.residual36Pct, leaseTerm, miles);
    const ls = lease({
      msrp: price,
      sellingPrice: price,
      destination: b.destination,
      docFee: FINANCE.docFee,
      acquisitionFee: b.acquisitionFee,
      capReduction: leaseDown,
      tradeIn,
      residualPct,
      moneyFactor: b.moneyFactor,
      termMonths: leaseTerm,
      taxRatePct: taxRate,
    });
    return { c, l, ls, down, residualPct };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price, tradeIn, taxRate, downPct, apr, term, leaseTerm, miles, leaseDown, b]);

  /** Headline figure per trim for the trim list (like Tesla's monthly trim prices). */
  function trimFigure(p: number) {
    if (p <= 0) return "Contact us";
    if (mode === "cash") return usd(p);
    if (mode === "finance") {
      const r = loan({ ...base(p), down: Math.round((p * downPct) / 100), aprPct: apr, termMonths: term });
      return `${usd(r.monthly)}/mo`;
    }
    const r = lease({
      msrp: p, sellingPrice: p, destination: b.destination, docFee: FINANCE.docFee, acquisitionFee: b.acquisitionFee,
      capReduction: leaseDown, tradeIn, residualPct: calc.residualPct, moneyFactor: b.moneyFactor, termMonths: leaseTerm, taxRatePct: taxRate,
    });
    return `${usd(r.monthly)}/mo`;
  }

  if (!priced.length) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
        <div className="font-display text-lg font-extrabold text-ink">Contact us for pricing</div>
        <p className="mt-1 text-[14px] text-ink-muted">
          Prices for the {name} are not listed yet. Our team will send cash, finance and lease options for the trim you want.
        </p>
        <Link href={`/online-inquiry?product=${encodeURIComponent(name)}`} className="btn-primary mt-4 inline-flex">Request a quote</Link>
      </div>
    );
  }

  const headline =
    mode === "cash"
      ? { big: usd(calc.c.total), small: taxRate > 0 ? "Est. total with tax and fees" : "Est. total before tax" }
      : mode === "finance"
        ? { big: `${usd(calc.l.monthly)}/mo`, small: `${term} months · ${apr.toFixed(2)}% APR · ${usd(calc.down)} down` }
        : { big: `${usd(calc.ls.monthly)}/mo`, small: `${leaseTerm} months · ${miles.toLocaleString("en-US")} mi/yr · ${usd(calc.ls.dueAtSigning)} due at signing` };

  return (
    <section aria-labelledby="pay-title" className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {/* mode switch */}
      <div className="border-b border-line bg-paper p-1.5">
        <div role="tablist" aria-label="How do you want to pay?" className="grid grid-cols-3 gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              role="tab"
              type="button"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "rounded-xl py-2.5 text-[14px] font-bold transition",
                mode === m.id ? "bg-white text-ink shadow-card ring-1 ring-line" : "text-ink-muted hover:text-ink",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <h2 id="pay-title" className="sr-only">Payment options for the {name}</h2>

        {/* headline */}
        <div aria-live="polite">
          {/* FTC: the vehicle price stays the most prominent amount wherever a payment is shown. */}
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted">Vehicle price</div>
              <div className="mt-1 font-display text-[32px] font-black leading-none tracking-tight text-ink">{usd(price)}</div>
            </div>
            {mode !== "cash" && (
              <div className="text-right">
                <div className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted">Est. payment</div>
                <div className="mt-1 font-display text-[26px] font-extrabold leading-none tracking-tight text-brand-primary">{headline.big}</div>
              </div>
            )}
          </div>
          {mode === "cash" && <div className="mt-3 font-display text-[22px] font-extrabold text-brand-primary">{headline.big}</div>}
          <div className="mt-2 text-[13px] font-medium text-ink-muted">{headline.small}</div>
        </div>

        {/* trims */}
        <fieldset className="mt-5">
          <legend className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-muted">Trim</legend>
          <div className="space-y-2">
            {trims.map((t, i) => {
              const ok = t.price > 0;
              const active = i === trimIdx;
              return (
                <button
                  key={t.name}
                  type="button"
                  disabled={!ok}
                  onClick={() => setTrimIdx(i)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition",
                    active ? "border-brand-dark ring-1 ring-brand-dark" : "border-line hover:border-ink-faint",
                    !ok && "cursor-not-allowed opacity-60",
                  )}
                >
                  <span className="text-[14px] font-semibold text-ink">{t.name}</span>
                  <span className="whitespace-nowrap font-display text-[14.5px] font-bold text-brand-dark">{trimFigure(t.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* inputs */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {mode === "finance" && (
            <>
              <Range
                label="Down payment"
                value={downPct}
                min={0}
                max={50}
                step={5}
                onChange={setDownPct}
                display={`${usd(calc.down)} (${downPct}%)`}
              />
              <Select
                label="Credit score"
                value={tier}
                onChange={(v) => {
                  setTier(v);
                  setAprEdit(null);
                }}
                options={CREDIT_TIERS.map((t) => ({ value: t.id, label: `${t.label} (${t.range})` }))}
              />
              <Chips label="Term" value={term} options={FINANCE.loan.terms} unit="mo" onChange={setTerm} />
              <NumberField label="APR (%)" value={apr} step={0.01} min={0} max={30} onChange={(v) => setAprEdit(v)} />
            </>
          )}
          {mode === "lease" && (
            <>
              <Chips label="Term" value={leaseTerm} options={FINANCE.lease.terms} unit="mo" onChange={setLeaseTerm} />
              <Chips label="Miles per year" value={miles} options={FINANCE.lease.miles} format={(m) => `${m / 1000}k`} onChange={setMiles} />
              <NumberField label="Cash down (cap cost reduction)" value={leaseDown} step={500} min={0} max={Math.round(price * 0.3)} money onChange={setLeaseDown} />
            </>
          )}
          <NumberField label="Trade-in value" value={tradeIn} step={500} min={0} max={price} money onChange={setTradeIn} />
          <NumberField label="Sales tax (%)" value={taxRate} step={0.25} min={0} max={12} onChange={setTaxRate} />
        </div>

        {/* breakdown */}
        <details className="group mt-5 rounded-xl border border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[13.5px] font-bold text-ink">
            See the breakdown
            <span aria-hidden className="text-ink-muted transition group-open:rotate-180">⌄</span>
          </summary>
          <dl className="border-t border-line px-4 py-3 text-[13.5px]">
            <Row k="MSRP" v={usd(price)} />
            <Row k={`Destination (${b.label}, est.)`} v={usd(b.destination)} />
            <Row k="Dealer documentation fee (est.)" v={usd(FINANCE.docFee)} />
            {mode !== "lease" && <Row k={`Sales tax (${taxRate}%)`} v={usd(calc.c.tax)} />}
            {tradeIn > 0 && <Row k="Trade-in" v={`− ${usd(tradeIn)}`} />}
            {mode === "cash" && <Row k="Estimated total" v={usd(calc.c.total)} strong />}
            {mode === "finance" && (
              <>
                <Row k="Down payment" v={`− ${usd(calc.down)}`} />
                <Row k="Amount financed" v={usd(calc.l.amountFinanced)} strong />
                <Row k={`${term} payments of`} v={usd(calc.l.monthly, true)} />
                <Row k="Total interest (finance charge)" v={usd(calc.l.financeCharge)} />
                <Row k="Total of payments" v={usd(calc.l.totalOfPayments)} />
              </>
            )}
            {mode === "lease" && (
              <>
                <Row k="Adjusted capitalized cost" v={usd(calc.ls.adjustedCapCost)} />
                <Row k={`Residual value (${calc.residualPct}% of MSRP)`} v={usd(calc.ls.residualValue)} />
                <Row k={`Money factor (≈ ${calc.ls.aprEquivalentPct.toFixed(2)}% APR)`} v={b.moneyFactor.toFixed(5)} />
                <Row k="Monthly depreciation + rent charge" v={usd(calc.ls.basePayment, true)} />
                <Row k={`Sales tax on payment (${taxRate}%)`} v={usd(calc.ls.monthlyTax, true)} />
                <Row k={`${leaseTerm} payments of`} v={usd(calc.ls.monthly, true)} strong />
                <Row k="Due at signing" v={usd(calc.ls.dueAtSigning)} strong />
                <Row k="· cash down" v={usd(leaseDown)} />
                <Row k="· first month" v={usd(calc.ls.monthly)} />
                <Row k={`· acquisition fee (${b.label}, est.)`} v={usd(b.acquisitionFee)} />
                <Row k="Excess mileage (typical)" v={`${usd(FINANCE.lease.excessPerMile, true)}/mi`} />
              </>
            )}
          </dl>
        </details>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href={`/online-inquiry?product=${encodeURIComponent(`${name} (${trims[trimIdx]?.name ?? ""})`)}&payment=${mode}`}
            className="btn-primary"
          >
            {mode === "cash" ? "Request a quote" : mode === "finance" ? "Get pre-qualified" : "Ask about lease offers"}
          </Link>
          <Link href="/service-appointment" className="btn-ghost">Book a test drive</Link>
        </div>

        {/* fine print (US: Reg Z for credit ads, Reg M for lease ads) */}
        <p className="mt-5 text-[12px] leading-relaxed text-ink-muted">{FINANCE.disclaimer[mode](finePrintValues())}</p>
      </div>
    </section>
  );

  function finePrintValues() {
    return {
      name,
      trim: trims[trimIdx]?.name ?? "",
      price: usd(price),
      destination: usd(b.destination),
      docFee: usd(FINANCE.docFee),
      apr: apr.toFixed(2),
      term,
      down: usd(calc.down),
      monthlyLoan: usd(calc.l.monthly, true),
      amountFinanced: usd(calc.l.amountFinanced),
      totalOfPayments: usd(calc.l.totalOfPayments),
      leaseTerm,
      miles: miles.toLocaleString("en-US"),
      monthlyLease: usd(calc.ls.monthly, true),
      dueAtSigning: usd(calc.ls.dueAtSigning),
      acquisitionFee: usd(b.acquisitionFee),
      excess: usd(FINANCE.lease.excessPerMile, true),
      disposition: usd(b.dispositionFee),
      asOf: FINANCE.asOf,
    };
  }
}

/* ---- small inputs ------------------------------------------------------- */

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4 py-1", strong && "font-bold text-ink")}>
      <dt className={strong ? "" : "text-ink-muted"}>{k}</dt>
      <dd className="whitespace-nowrap tabular-nums">{v}</dd>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-muted">{children}</span>;
}

function Chips<T extends number>({
  label, value, options, onChange, unit, format,
}: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; unit?: string; format?: (v: T) => string }) {
  return (
    <div role="group" aria-label={label}>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={o === value}
            onClick={() => onChange(o)}
            className={cn(
              "rounded-lg border px-3 py-2 text-[13px] font-bold transition",
              o === value ? "border-brand-dark bg-brand-dark text-white" : "border-line bg-white text-ink-soft hover:border-ink-faint",
            )}
          >
            {format ? format(o) : `${o}${unit ? ` ${unit}` : ""}`}
          </button>
        ))}
      </div>
    </div>
  );
}

function NumberField({
  label, value, onChange, step = 1, min = 0, max, money,
}: { label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; money?: boolean }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <div className="relative">
        {money && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-ink-muted">$</span>}
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => {
            const n = Number(e.target.value);
            onChange(Number.isFinite(n) ? Math.min(max ?? Infinity, Math.max(min, n)) : 0);
          }}
          className={cn("field mt-0 py-2.5 tabular-nums", money && "pl-7")}
        />
      </div>
    </label>
  );
}

function Range({
  label, value, onChange, min, max, step, display,
}: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; display: string }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <div className="flex items-center justify-between text-[13.5px] font-bold text-ink">{display}</div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-brand-primary"
      />
    </label>
  );
}

function Select({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field mt-0 py-2.5">
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
