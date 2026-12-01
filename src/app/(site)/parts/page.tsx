import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import IconCard from "@/components/site/IconCard";
import Reveal from "@/components/site/Reveal";
import { telHref } from "@/lib/utils";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Parts & Accessories",
  description:
    "Genuine OEM parts and accessories for BMW, Mercedes-Benz, Audi and Lexus vehicles. In stock at our parts counter or available by special order.",
  keywords: ["OEM parts", "genuine parts", "BMW parts", "Mercedes-Benz parts", "Audi parts", "Lexus parts", "car accessories"],
  alternates: { canonical: "/parts" },
};

export const dynamic = "force-dynamic";

const WHY = [
  { icon: "quality", title: "Engineered to fit", body: "Made to the manufacturer's specification for your model, so parts fit the first time." },
  { icon: "certified", title: "Safety & performance", body: "Built to the same standards as the parts your vehicle left the factory with." },
  { icon: "warranty", title: "Parts warranty", body: "Genuine parts carry the manufacturer's parts warranty. [Parts warranty terms]" },
  { icon: "finance", title: "Protects resale value", body: "A genuine-parts service history reassures buyers and supports what your vehicle is worth." },
];

const CATEGORIES = [
  { icon: "diagnostics", title: "Maintenance Parts", body: "Filters, wiper blades, brake pads, rotors, batteries and fluids." },
  { icon: "bodyshop", title: "Collision Parts", body: "Panels, bumpers, lighting and glass for body repairs." },
  { icon: "tire", title: "Wheels & Tires", body: "Brand-approved tires, wheels and seasonal wheel-and-tire packages." },
  { icon: "detailing", title: "Accessories", body: "Floor mats, cargo solutions, roof racks, chargers and appearance items." },
  { icon: "parts", title: "Special Orders", body: "Anything not on the shelf can be ordered by part number or VIN." },
  { icon: "roadside", title: "Wholesale", body: "Parts for independent repair shops and fleet customers. [Placeholder text: describe your wholesale program.]" },
];

const BRANDS = ["BMW", "Mercedes-Benz", "Audi", "Lexus"];

const GENUINE = ["Built to manufacturer specifications", "Exact fit for your model", "Manufacturer parts warranty", "Supports warranty and lease return", "Protects resale value"];
const AFTERMARKET = ["Fit and finish can vary", "Materials and quality vary by maker", "Warranty varies by maker", "May raise questions at lease return", "Can lower resale value"];

export default async function PartsPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Genuine OEM" title="Parts & Accessories" subtitle="Genuine parts and accessories for BMW, Mercedes-Benz, Audi and Lexus vehicles, at the counter or by special order." />

      {/* brands served (text only, no manufacturer logos) */}
      <section className="border-b border-line bg-paper">
        <div className="container-site flex flex-col items-center gap-5 py-7 sm:flex-row sm:justify-between">
          <p className="text-center text-[14px] font-medium text-ink-muted sm:text-left">
            Genuine OEM parts and accessories for the four brands we sell and service.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-2.5">
            {BRANDS.map((b) => (
              <li key={b} className="rounded-full border border-line bg-white px-4 py-2 font-display text-[14px] font-bold text-ink">{b}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* why genuine */}
      <section className="container-site pt-[50px]">
        <div className="max-w-[640px]">
          <div className="eyebrow">Why genuine</div>
          <h2 className="section-title mt-2.5">Made for your vehicle</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">
            Aftermarket parts can look similar, but genuine OEM parts are designed and tested for your specific vehicle, so fit, safety and durability match what left the factory.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, idx) => (
            <Reveal key={w.title} delay={idx * 40}>
              <IconCard {...w} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* categories */}
      <section className="container-site pt-14">
        <h2 className="section-title">What&apos;s at our parts counter</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, idx) => (
            <Reveal key={c.title} delay={idx * 40}>
              <IconCard {...c} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* genuine vs imitation */}
      <section className="container-site pt-14">
        <h2 className="section-title">Genuine OEM vs aftermarket</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border-2 border-brand-primary/25 bg-white shadow-card">
            <div className="flex items-center gap-2 bg-brand-primary px-6 py-4 font-display text-[15px] font-extrabold text-white">Genuine OEM Parts</div>
            <ul className="space-y-3 p-6">
              {GENUINE.map((g) => (
                <li key={g} className="flex items-start gap-3 text-[14px] text-ink-soft">
                  <span className="mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-brand-primary/10 text-brand-primary">
                    <svg viewBox="0 0 20 20" fill="none" className="h-3 w-3"><path d="M4 10.5l3.5 3.5L16 5.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="flex items-center gap-2 bg-ink/[0.06] px-6 py-4 font-display text-[15px] font-extrabold text-ink-muted">Aftermarket Parts</div>
            <ul className="space-y-3 p-6">
              {AFTERMARKET.map((g) => (
                <li key={g} className="flex items-start gap-3 text-[14px] text-ink-muted">
                  <span className="mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-ink/10 text-ink-faint">
                    <svg viewBox="0 0 20 20" fill="none" className="h-3 w-3"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
                  </span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-site pt-12">
        <div className="flex flex-col items-center justify-between gap-5 rounded-[18px] bg-brand-dark px-8 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">Looking for a specific part?</h2>
            <p className="mt-1.5 max-w-[460px] leading-relaxed text-ondark">Send us your VIN and part details, or call the parts counter, and we&apos;ll confirm availability and pricing.</p>
          </div>
          <div className="flex flex-shrink-0 flex-wrap justify-center gap-3">
            <Link href="/online-inquiry" className="btn-light">Send a parts inquiry</Link>
            <a href={telHref(settings.tel)} className="btn-outline-light">Call parts {settings.tel}</a>
          </div>
        </div>
      </section>
      <div className="h-[70px]" />
    </>
  );
}
