import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import IconCard from "@/components/site/IconCard";
import Reveal from "@/components/site/Reveal";
import { WarrantyShieldIcon, CheckIcon } from "@/components/site/ServiceIcons";
import { cn } from "@/lib/utils";
import { facilities, warrantyRows } from "@/data";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Customer Care",
  description: "Service facilities, warranty overview and customer support for BMW, Mercedes-Benz, Audi and Lexus owners at [Dealership Name].",
  keywords: ["customer care", "car warranty", "service center", "luxury car service"],
  alternates: { canonical: "/customer-care" },
};

export const dynamic = "force-dynamic";

export default async function CustomerCarePage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Owner support" title="Customer Care" subtitle="A modern service center, genuine OEM parts and a team that follows every concern through to resolution." />

      <section className="container-site pt-[50px]">
        <Reveal>
          <div className="eyebrow">What we offer</div>
          <h2 className="section-title mt-2.5">Service facilities</h2>
        </Reveal>
        <div className="mt-[26px] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f, idx) => (
            <Reveal key={f.title} delay={idx * 40}>
              <IconCard icon={f.icon} title={f.title} body={f.body} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-site pt-[60px]">
        <Reveal>
          <div className="eyebrow">Peace of mind</div>
          <h2 className="section-title mt-2.5">Warranty overview</h2>
          <p className="mt-3 max-w-[640px] text-[14.5px] leading-relaxed text-ink-muted">Coverage differs by brand, model and model year. See your warranty booklet for exact terms.</p>
        </Reveal>

        <Reveal delay={60}>
          <div className="mt-[26px] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            {/* header */}
            <div className="grid grid-cols-[1.1fr_1.5fr] bg-gradient-to-r from-brand-dark to-brand-darker">
              <div className="flex items-center gap-2.5 px-5 py-4 text-white sm:px-7">
                <WarrantyShieldIcon className="h-[18px] w-[18px] text-brand-sky" />
                <span className="text-[12.5px] font-bold uppercase tracking-[0.07em]">Coverage</span>
              </div>
              <div className="flex items-center px-5 py-4 sm:px-7">
                <span className="text-[12.5px] font-bold uppercase tracking-[0.07em] text-brand-sky">Terms</span>
              </div>
            </div>
            {/* rows */}
            {warrantyRows.map((w, i) => (
              <div
                key={w.item}
                className={cn(
                  "group grid grid-cols-[1.1fr_1.5fr] items-center border-t border-line transition-colors duration-200 hover:bg-paper",
                  i % 2 === 1 && "bg-paper/40",
                )}
              >
                <div className="flex items-start gap-3 px-5 py-[18px] sm:px-7">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-primary/10 text-brand-primary transition-colors duration-200 group-hover:bg-brand-primary group-hover:text-white">
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                  <span className="text-[14.5px] font-semibold leading-snug text-ink">{w.item}</span>
                </div>
                <div className="px-5 py-[18px] text-[13.5px] leading-relaxed text-ink-soft sm:px-7">{w.term}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* support strip */}
        <Reveal delay={120}>
          <div className="mt-5 flex flex-wrap items-center gap-4 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-brand-dark to-brand-darker px-6 py-5 text-white">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-white ring-1 ring-white/15">
              <WarrantyShieldIcon className="h-6 w-6" />
            </div>
            <div className="min-w-[200px] flex-1">
              <div className="font-display text-[17px] font-bold">Need service support?</div>
              <div className="mt-0.5 text-[13.5px] text-ondark">
                Service: {settings.servicePhone} · Collision: {settings.warrantyPhone}
              </div>
            </div>
            <Link
              href="/service-appointment"
              className="rounded-full bg-brand-primary px-6 py-3 text-sm font-bold text-white shadow-cta transition hover:bg-brand-primary-dk"
            >
              Schedule service
            </Link>
          </div>
        </Reveal>
      </section>
      <div className="h-[70px]" />
    </>
  );
}
