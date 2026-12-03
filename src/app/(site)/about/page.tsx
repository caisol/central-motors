import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/site/Reveal";
import { aboutStats, ceo, mission, vision } from "@/data";

export const metadata: Metadata = {
  title: "About Us",
  description: "About [Dealership Name], a multi-brand luxury dealership for BMW, Mercedes-Benz, Audi and Lexus: sales, service and parts under one roof.",
  keywords: ["luxury car dealership", "multi-brand dealership", "BMW Mercedes-Benz Audi Lexus dealer"],
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div aria-hidden className="absolute -right-28 -top-52 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgb(var(--c-accent)/.4),transparent_65%)]" />
        <div className="container-site relative">
          <div className="eyebrow-light">Who we are</div>
          <h1 className="mt-2.5 max-w-[760px] font-display text-[clamp(30px,4.4vw,50px)] font-black leading-[1.05] tracking-tight text-white">
            Four luxury brands. One team.
          </h1>
          <p className="mt-4 max-w-[620px] text-[17px] leading-relaxed text-ondark">
            Since 2005, [Dealership Name] has served drivers across New York with BMW, Mercedes-Benz, Audi and Lexus sales, service and parts under one roof. One team helps you compare models, finance or lease, and look after the car for as long as you own it.
          </p>
        </div>
      </section>

      <section className="container-site grid grid-cols-1 items-center gap-10 pt-[60px] lg:grid-cols-2">
        <Reveal>
          <div className="eyebrow">A message from our general manager</div>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">A commitment to every customer.</h2>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-soft">&ldquo;{ceo.message}&rdquo;</p>
          <div className="mt-[18px] flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-dark font-display font-extrabold text-white">{ceo.initials}</div>
            <div>
              <div className="font-bold text-ink">{ceo.name}</div>
              <div className="text-[13px] text-ink-muted">{ceo.role}</div>
            </div>
          </div>
        </Reveal>
        <Reveal className="relative min-h-[300px] overflow-hidden rounded-[20px] border border-line shadow-card">
          <Image
            src="/images/site/about-dealership.jpg"
            alt="Dealership showroom"
            fill
            sizes="(max-width:1024px) 92vw, 46vw"
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(var(--c-darker)/.55),transparent_46%)]" />
          <div className="absolute bottom-4 left-4 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-bold tracking-wide text-white backdrop-blur-sm">
            BMW · Mercedes-Benz · Audi · Lexus
          </div>
        </Reveal>
      </section>

      <section className="container-site grid grid-cols-1 gap-[18px] pt-[60px] lg:grid-cols-2">
        {[{ k: "Our Mission", v: mission }, { k: "Our Vision", v: vision }].map((m, i) => (
          <Reveal key={m.k} delay={i * 80} className="card p-7">
            <div className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-brand-primary">{m.k}</div>
            <p className="mt-3 text-base font-medium leading-relaxed text-ink">{m.v}</p>
          </Reveal>
        ))}
      </section>

      <section className="mt-16 bg-brand-dark">
        <div className="container-site grid grid-cols-2 gap-5 py-12 lg:grid-cols-4">
          {aboutStats.map((s, i) => (
            <Reveal key={s.label} delay={i * 60} className="min-w-0">
              <div className="break-words font-display text-[clamp(26px,7.5vw,40px)] font-black leading-none text-white">{s.num}</div>
              <div className="mt-1.5 text-[13.5px] font-medium text-ondark-muted">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>
      <div className="h-[70px]" />
    </>
  );
}
