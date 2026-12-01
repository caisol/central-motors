import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import HeroCarousel, { type HeroSlide } from "@/components/site/HeroCarousel";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import ValueProps from "@/components/site/ValueProps";
import AfterSales from "@/components/site/AfterSales";
import TestDriveStrip from "@/components/site/TestDriveStrip";
import NewsSlider from "@/components/site/NewsSlider";
import { telHref } from "@/lib/utils";
import { homeHero, homeStats, valueProps, afterSales, MODELS_STAT_LABEL } from "@/data";
import { getFeaturedProducts, getProducts, getNewsPaged, getCategories, getSettings } from "@/data/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "[Dealership Name] | BMW, Mercedes-Benz, Audi & Lexus" },
  description:
    "Shop new BMW, Mercedes-Benz, Audi and Lexus vehicles, certified pre-owned, financing and leasing, trade-in appraisal, factory-trained service and OEM parts. Demo template with placeholder details.",
  keywords: ["luxury car dealer", "BMW", "Mercedes-Benz", "Audi", "Lexus", "certified pre-owned", "auto financing", "service center"],
  alternates: { canonical: "/" },
};

export default async function Home() {
  const slides: HeroSlide[] = homeHero;
  // Lineup order is managed from the admin panel (Products → Order arrows).
  const [featured, news, allModels, categories, settings] = await Promise.all([
    getFeaturedProducts(8),
    getNewsPaged(1, 6),
    getProducts(),
    getCategories(),
    getSettings(),
  ]);
  // Keep the models stat honest, it follows whatever is published in the admin panel.
  const stats = homeStats.map((s) => (s.label === MODELS_STAT_LABEL ? { ...s, num: String(allModels.length) } : s));
  const brandCards = categories.map((c) => ({ ...c, count: allModels.filter((p) => p.category === c.slug).length }));
  const testDriveModels = allModels.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <>
      <HeroCarousel slides={slides} />

      {/* test-drive lead strip */}
      <TestDriveStrip models={testDriveModels} />

      {/* stats strip */}
      <section className="border-b border-line bg-paper">
        <div className="container-site grid grid-cols-3 gap-4 py-7">
          {stats.map((s) => (
            <div key={s.label} className="text-center sm:text-left">
              <div className="font-display text-3xl font-black text-brand-dark sm:text-4xl">{s.num}</div>
              <div className="mt-1 text-[12px] text-ink-muted sm:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* shop by brand */}
      <section className="container-site pt-[70px]">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="eyebrow">New vehicles</div>
            <h2 className="section-title mt-2.5">Shop by brand</h2>
          </div>
          <Link href="/products" className="text-sm font-bold text-brand-blue">View all models →</Link>
        </div>
        <div className="mt-[30px] grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          {brandCards.map((b, idx) => (
            <Reveal key={b.slug} delay={idx * 50}>
              <Link
                href={`/products/${b.slug}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-dark/15 hover:shadow-lift"
              >
                <span aria-hidden className="absolute -right-2 -top-6 font-display text-[120px] font-black italic leading-none text-brand-dark/[0.05]">{b.glyph}</span>
                <span className="relative font-display text-[24px] font-black tracking-tight text-ink">{b.name}</span>
                <p className="relative mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-muted">{b.blurb}</p>
                <span className="relative mt-5 flex items-center justify-between text-[13px] font-bold">
                  <span className="text-ink-soft">{b.count} {b.count === 1 ? "model" : "models"}</span>
                  <span className="text-brand-primary">
                    Shop {b.name} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* featured models */}
      {featured.length > 0 && (
        <section className="container-site pt-[70px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="eyebrow">Showroom</div>
              <h2 className="section-title mt-2.5">Featured models</h2>
            </div>
            <Link href="/products" className="text-sm font-bold text-brand-blue">View all models →</Link>
          </div>
          <div className="mt-[30px] grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, idx) => (
              <Reveal key={p.slug} delay={idx * 50}><ProductCard product={p} /></Reveal>
            ))}
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-ink-faint">
            MSRP excludes destination and handling, taxes, title, license, registration and dealer fees. Dealer sets actual price. Sample data for demonstration only.
          </p>
        </section>
      )}

      {/* value props */}
      <section className="mt-[70px] border-y border-[#E9EDF3] bg-paper">
        <div className="container-site py-[60px]">
          <div className="mx-auto max-w-[620px] text-center">
            <div className="eyebrow">Why buy here</div>
            <h2 className="section-title mt-2.5">More than a showroom</h2>
            <p className="mt-3 leading-relaxed text-ink-muted">Certified pre-owned, financing, trade-ins, service and parts, all under one roof. Tap a card for more.</p>
          </div>
          <Reveal className="mt-[38px] block">
            <ValueProps items={valueProps} />
          </Reveal>
        </div>
      </section>

      {/* service teaser */}
      <section id="service" className="container-site scroll-mt-[88px] pt-[70px]">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <Reveal className="relative block aspect-[4/3] overflow-hidden rounded-[22px] shadow-lift">
            <Image
              src="/images/site/service-workshop.jpg"
              alt="Technician working on a vehicle in the service center"
              fill
              sizes="(max-width:1024px) 92vw, 46vw"
              className="object-cover"
            />
          </Reveal>
          <div>
            <div className="eyebrow">Service &amp; parts</div>
            <h2 className="section-title mt-2.5">Care that lasts beyond the sale</h2>
            <p className="mt-3 max-w-[560px] leading-relaxed text-ink-muted">
              Factory-trained technicians, genuine OEM parts, an express lane for quick visits and a collision center for the
              bigger jobs. Service: <a href={telHref(settings.servicePhone)} className="font-semibold text-ink">{settings.servicePhone}</a>.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/service-appointment" className="btn-primary">Schedule service</Link>
              <Link href="/services" className="btn-ghost">All services</Link>
            </div>
          </div>
        </div>
        <Reveal className="mt-[30px] block">
          <AfterSales items={afterSales} />
        </Reveal>
      </section>

      {/* news */}
      {news.items.length > 0 && (
        <section className="container-site pt-[70px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow">From the dealership</div>
              <h2 className="section-title mt-2.5">Latest news</h2>
            </div>
            <Link href="/news" className="text-sm font-bold text-brand-blue">View all news →</Link>
          </div>
          <div className="mt-7">
            <NewsSlider initialItems={news.items} initialHasMore={news.hasMore} />
          </div>
        </section>
      )}

      {/* closing CTA */}
      <section className="container-site pb-20 pt-[70px]">
        <div className="relative overflow-hidden rounded-3xl bg-brand-dark px-10 py-14 text-center">
          <div aria-hidden className="absolute -right-20 -top-44 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.08),transparent_65%)]" />
          <div className="relative">
            <h2 className="text-balance font-display text-[clamp(26px,3.6vw,40px)] font-black tracking-tight text-white">Ready to take the next step?</h2>
            <p className="mx-auto mt-3.5 max-w-[520px] leading-relaxed text-ondark">Request a quote on any model, value your trade-in, or talk to our team directly.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/online-inquiry" className="btn-light">Get a quote</Link>
              <Link href="/contact" className="btn-outline-light">Contact us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
