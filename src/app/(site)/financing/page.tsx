import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import IconCard from "@/components/site/IconCard";
import FinanceCalculator from "@/components/site/FinanceCalculator";
import { getCategories, getProducts } from "@/data/db";
import { FINANCE } from "@/data/finance";

export const metadata: Metadata = {
  title: "Financing & Leasing",
  description:
    "Estimate cash, finance and lease payments for new BMW, Mercedes-Benz, Audi and Lexus models, get pre-qualified, and value your trade-in. Estimates only; subject to credit approval.",
  keywords: ["car financing", "car lease", "auto loan calculator", "lease calculator", "get pre-qualified", "trade-in value"],
  alternates: { canonical: "/financing" },
};

export const dynamic = "force-dynamic";

const WAYS = [
  {
    icon: "finance",
    title: "Buy with cash",
    body: "Pay the full price up front. No interest and no monthly payment, and the car is yours from day one.",
  },
  {
    icon: "certified",
    title: "Finance",
    body: "Spread the cost over 36 to 84 months. You own the car at the end and can drive as many miles as you like.",
  },
  {
    icon: "warranty",
    title: "Lease",
    body: "Pay for the part of the car's value you use, usually over 24 to 39 months. Lower payments, a mileage limit, and a new car more often.",
  },
];

const COMPARE: [string, string, string][] = [
  ["Monthly payment", "Higher", "Lower"],
  ["Ownership", "You own the car", "You return it, or buy it at the residual value"],
  ["Mileage", "No limit", "Annual limit; a charge per extra mile"],
  ["Wear and tear", "Affects resale value only", "Excess wear is charged at lease end"],
  ["Customising", "Anything you like", "Limited; the car goes back to the lender"],
  ["At the end", "Keep, sell or trade it", "Return, buy, or lease a new car"],
];

const FAQ = [
  {
    q: "Are these payments an offer?",
    a: "No. They are estimates to help you plan. The actual rate, term and payment depend on your credit, the lender, the vehicle, taxes and fees, and are confirmed only after you apply.",
  },
  {
    q: "What is a money factor?",
    a: "It is the lease version of an interest rate. Multiply it by 2,400 to get a rough APR. For example, 0.00250 is about 6.0% APR.",
  },
  {
    q: "What is the residual value?",
    a: "It is what the lender expects the car to be worth at the end of the lease, as a percentage of MSRP. A higher residual means a lower monthly payment.",
  },
  {
    q: "Does my trade-in lower my sales tax?",
    a: "In most states, sales tax is charged on the price minus your trade-in value. A few states do not give this credit. Our team will confirm the rules for your state.",
  },
  {
    q: "What does 'due at signing' include?",
    a: "Usually your cash down payment, the first monthly payment and the lender's acquisition fee. Taxes, title and registration may be added depending on your state.",
  },
];

export default async function FinancingPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const brandName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const models = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.category,
    brandName: brandName[p.category] ?? p.category,
    trims: p.variants.map((v) => ({ name: v.name, price: v.price })),
  }));

  return (
    <>
      <PageHero
        eyebrow="Financing"
        title="Financing & Leasing"
        subtitle="Compare cash, finance and lease on any model, see the full breakdown, then talk to our finance team when you are ready."
      />

      {/* three ways to pay */}
      <section className="container-site pt-[50px]">
        <div className="max-w-[640px]">
          <div className="eyebrow">Three ways to pay</div>
          <h2 className="section-title mt-2.5">Pick what fits your budget</h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {WAYS.map((w) => (
            <IconCard key={w.title} icon={w.icon} title={w.title} body={w.body} />
          ))}
        </div>
      </section>

      {/* calculator */}
      <section id="calculator" className="container-site scroll-mt-28 pt-[60px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <div className="eyebrow">Payment calculator</div>
            <h2 className="section-title mt-2.5">Estimate your payment</h2>
            <p className="mt-3 leading-relaxed text-ink-muted">
              Choose a model and trim, then switch between Cash, Finance and Lease. Change the down payment, term,
              credit score, mileage, trade-in and sales tax to see how the payment moves.
            </p>
            <ul className="mt-5 space-y-2 text-[14.5px] text-ink-soft">
              <li>• Finance terms from {FINANCE.loan.terms[0]} to {FINANCE.loan.terms[FINANCE.loan.terms.length - 1]} months</li>
              <li>• Lease terms of {FINANCE.lease.terms.join(", ")} months</li>
              <li>• {FINANCE.lease.miles.map((m) => `${m.toLocaleString("en-US")}`).join(", ")} miles a year</li>
              <li>• Rates shown are illustrative, as of {FINANCE.asOf}</li>
            </ul>
          </div>
          <FinanceCalculator models={models} />
        </div>
      </section>

      {/* finance vs lease */}
      <section className="container-site pt-[60px]">
        <div className="eyebrow">Finance or lease?</div>
        <h2 className="section-title mt-2.5">Side by side</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[560px] text-left text-[14.5px]">
            <thead className="bg-paper text-[12px] font-bold uppercase tracking-[0.06em] text-ink-muted">
              <tr>
                <th className="px-5 py-3"> </th>
                <th className="px-5 py-3">Finance</th>
                <th className="px-5 py-3">Lease</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([k, f, l]) => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className="px-5 py-3.5 font-semibold text-ink">{k}</th>
                  <td className="px-5 py-3.5 text-ink-soft">{f}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{l}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* pre-qualify + trade-in */}
      <section className="container-site grid grid-cols-1 gap-5 pt-[60px] md:grid-cols-2">
        <div id="pre-qualify" className="scroll-mt-28 rounded-[22px] bg-brand-dark p-8 text-white">
          <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand-sky">Get pre-qualified</div>
          <h2 className="mt-2 font-display text-[26px] font-extrabold">Know your budget before you visit</h2>
          <p className="mt-3 leading-relaxed text-ondark">
            Send us a few details and our finance team will contact you with options from our lending partners.
            Pre-qualification is not a credit approval. [Placeholder: describe your pre-qualification process.]
          </p>
          <Link href="/online-inquiry?topic=financing" className="mt-6 inline-flex rounded-full bg-white px-6 py-3 font-bold text-brand-dark transition hover:-translate-y-0.5">
            Start pre-qualification
          </Link>
        </div>
        <div id="trade-in" className="scroll-mt-28 rounded-[22px] border border-line bg-paper p-8">
          <div className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand-blue">Value your trade</div>
          <h2 className="mt-2 font-display text-[26px] font-extrabold text-ink">Put your current car toward the next one</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            Tell us the year, make, model, mileage and condition. We will send a trade-in estimate, and in most states
            your trade-in also lowers the sales tax on your new car.
          </p>
          <Link href="/online-inquiry?topic=trade-in" className="btn-primary mt-6 inline-flex">Get a trade-in estimate</Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-site pb-[70px] pt-[60px]">
        <div className="eyebrow">Questions</div>
        <h2 className="section-title mt-2.5">Financing FAQ</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl border border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {f.q}
                <span aria-hidden className="text-ink-muted transition group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-2 leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-[12.5px] leading-relaxed text-ink-muted">{FINANCE.pageDisclaimer}</p>
      </section>
    </>
  );
}
