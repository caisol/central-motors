import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import Reveal from "@/components/site/Reveal";
import ServicesExplorer from "@/components/site/ServicesExplorer";
import { serviceSections } from "@/data";

export const metadata: Metadata = {
  title: "Services",
  description: "Service department, express service, parts, collision center, tire center, detailing, loaner and shuttle, certified pre-owned, financing and leasing, and trade-in appraisal.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Sales & service" title="Services" subtitle="Everything beyond the showroom: service, parts, collision repair, certified pre-owned, financing and trade-ins." />
      <section className="mx-auto max-w-[1100px] px-5 py-14 sm:px-8">
        <Reveal>
          <p className="mb-7 max-w-[640px] text-[15px] leading-relaxed text-ink-muted">
            Tap any service to see what&apos;s included. Our team is here for the whole journey,
            from your first trade-in appraisal to every service visit after.
          </p>
        </Reveal>
        <Reveal delay={60}>
          <ServicesExplorer services={serviceSections} />
        </Reveal>
      </section>
    </>
  );
}
