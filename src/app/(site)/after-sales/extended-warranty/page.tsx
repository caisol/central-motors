import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import IconCard from "@/components/site/IconCard";
import Reveal from "@/components/site/Reveal";
import { warrantyRows } from "@/data";
import { telHref, cn } from "@/lib/utils";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Extended Protection Plans",
  description:
    "Optional vehicle protection plans that extend coverage beyond the manufacturer's warranty for BMW, Mercedes-Benz, Audi and Lexus vehicles, honored at our service center.",
  keywords: ["extended warranty", "vehicle service contract", "extended protection plan", "luxury car warranty"],
  alternates: { canonical: "/after-sales/extended-warranty" },
};

export const dynamic = "force-dynamic";

const BENEFITS = [
  { icon: "warranty", title: "Beyond factory coverage", body: "Protection that continues after the manufacturer's new vehicle limited warranty ends." },
  { icon: "workshop", title: "Honored at our service center", body: "Covered repairs handled by factory-trained technicians using genuine OEM parts." },
  { icon: "finance", title: "Plans by term and mileage", body: "Choose a term and mileage limit that match how you drive. [Plan terms: years / miles]" },
  { icon: "certified", title: "Transferable options", body: "Some plans can transfer to a new owner, which can help at resale. [Confirm with plan provider.]" },
];

const STEPS = [
  { n: "01", title: "Choose your plan", body: "Tell us your vehicle and how you drive. We'll explain the coverage levels available for it." },
  { n: "02", title: "Drive with coverage", body: "Covered components are protected against unexpected repair bills for the plan term." },
  { n: "03", title: "Claim at our service center", body: "If a covered repair is needed, bring it in. We handle the claim with the plan administrator." },
];

export default async function ExtendedProtectionPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="Service · Protection"
        title="Extended Protection Plans"
        subtitle="Optional coverage that keeps your vehicle protected after the factory warranty ends, on terms that suit how you drive."
      />

      {/* intro + highlight */}
      <section className="container-site grid items-center gap-8 pt-[50px] lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <p className="max-w-[600px] text-[15.5px] leading-relaxed text-ink-muted">
            Every new BMW, Mercedes-Benz, Audi and Lexus comes with a manufacturer&apos;s limited warranty.
            An optional protection plan (vehicle service contract) carries that peace of mind further.
            Covered repairs are handled at our service center with genuine OEM parts.
            [Placeholder text: name your plan provider and summarize what is and is not covered.]
          </p>
        </Reveal>
        <Reveal delay={80}>
          <div className="rounded-2xl bg-brand-dark px-7 py-6 text-white">
            <div className="font-display text-[clamp(24px,3vw,30px)] font-black leading-tight">[XX] yrs / [XX,XXX] mi</div>
            <div className="mt-2 text-[13.5px] leading-relaxed text-ondark">
              Extend coverage beyond the <span className="font-bold text-white">[Manufacturer warranty: years / miles]</span> with a plan built around your driving.
            </div>
          </div>
        </Reveal>
      </section>

      {/* benefits */}
      <section className="container-site pt-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, idx) => (
            <Reveal key={b.title} delay={idx * 40}>
              <IconCard {...b} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="container-site pt-14">
        <h2 className="section-title">How it works</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STEPS.map((s, idx) => (
            <Reveal key={s.n} delay={idx * 60}>
              <div className="relative h-full overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card">
                <span aria-hidden className="absolute -right-3 -top-4 font-display text-[76px] font-black leading-none text-brand-dark/[0.05]">{s.n}</span>
                <div className="relative">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-primary font-display text-[13px] font-extrabold text-white">{s.n}</div>
                  <h3 className="mt-3.5 font-display text-[17px] font-bold text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{s.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* coverage table */}
      <section className="container-site pt-14">
        <h2 className="section-title">Warranty overview by brand</h2>
        <p className="mt-3 max-w-[620px] leading-relaxed text-ink-muted">Coverage differs by brand, model and model year. Placeholders below are filled in by the dealer; final terms are in your warranty booklet or plan contract.</p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-line shadow-card">
          <div className="flex items-center justify-between bg-brand-dark px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] text-white/80">
            <span>Coverage</span>
            <span>Term</span>
          </div>
          {warrantyRows.map((r, i) => (
            <div
              key={r.item}
              className={cn(
                "flex flex-col gap-1 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between",
                i % 2 === 1 ? "bg-paper" : "bg-white",
              )}
            >
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 flex-shrink-0 rounded-full bg-brand-primary" />
                <span className="font-display text-[15px] font-bold text-ink">{r.item}</span>
              </div>
              <div className="pl-5 text-[13.5px] text-ink-muted sm:pl-0 sm:text-right">{r.term}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] text-ink-faint">Sample content for a demo template. Coverage is subject to the manufacturer&apos;s warranty terms and the contract of the plan you choose.</p>
      </section>

      {/* CTA */}
      <section className="container-site pt-12">
        <div className="flex flex-col items-center justify-between gap-5 rounded-[18px] bg-brand-dark px-8 py-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">Talk to our service team</h2>
            <p className="mt-1.5 max-w-[460px] leading-relaxed text-ondark">We&apos;ll walk you through the available plans and help you find the right coverage for your vehicle.</p>
          </div>
          <div className="flex flex-shrink-0 flex-wrap justify-center gap-3">
            <a href={telHref(settings.servicePhone)} className="btn-light">Call {settings.servicePhone}</a>
            <Link href="/customer-care" className="btn-outline-light">Customer care</Link>
          </div>
        </div>
      </section>
      <div className="h-[70px]" />
    </>
  );
}
