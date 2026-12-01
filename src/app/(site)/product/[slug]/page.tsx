import Link from "next/link";
import PaymentEstimator from "@/components/site/PaymentEstimator";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductGallery from "@/components/site/ProductGallery";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import VariantComparison from "@/components/site/VariantComparison";
import FeatureHighlights from "@/components/site/FeatureHighlights";
import TagMarquee from "@/components/site/TagMarquee";
import JsonLd from "@/components/site/JsonLd";
import { formatPrice } from "@/lib/utils";
import { getProductBySlug, getRelatedProducts, getAdjacentProducts, categoryName, getSettings } from "@/data/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  if (!p) return { title: "Model not found" };
  const title = `${p.name}: Price, Trims & Specs`;
  const priceText = p.startPrice > 0 ? `MSRP from ${formatPrice(p.startPrice)}. ` : "";
  const description = `${p.name} ${p.tag}. ${priceText}Compare ${p.variants.length > 1 ? `${p.variants.length} trims, ` : ""}specs, colors and features, and book a test drive online.`;
  return {
    title,
    description,
    keywords: [
      p.name, `${p.name} price`, `${p.name} MSRP`, `${p.name} specs`, `${p.name} trims`, `${p.name} lease`,
    ],
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/product/${p.slug}`,
      images: p.images?.[0] ? [{ url: p.images[0], alt: p.name }] : [],
    },
    twitter: { card: "summary_large_image", title, images: p.images?.[0] ? [p.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();
  const [catName, related, adjacent, settings] = await Promise.all([
    categoryName(product.category),
    getRelatedProducts(product, 4),
    getAdjacentProducts(product.slug),
    getSettings(),
  ]);
  const { prev, next } = adjacent;
  const comparison = product.specs?.comparison;
  const colors = product.specs?.colors ?? [];

  const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const prices = product.variants.map((v) => v.price).filter((p) => p > 0);
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: product.name,
    brand: { "@type": "Brand", name: catName },
    description: product.desc,
    image: (product.images ?? []).map((i) => `${SITE_URL}${i}`),
    bodyType: product.tag || undefined,
    url: `${SITE_URL}/product/${product.slug}`,
    offers: prices.length
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
          availability:
            product.status === "DISCONTINUED"
              ? "https://schema.org/Discontinued"
              : product.status === "COMING_SOON"
                ? "https://schema.org/PreOrder"
                : "https://schema.org/InStock",
          seller: { "@type": "AutoDealer", name: settings.siteName },
        }
      : undefined,
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Products", item: `${SITE_URL}/products` },
      { "@type": "ListItem", position: 2, name: catName, item: `${SITE_URL}/products/${product.category}` },
      { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_URL}/product/${product.slug}` },
    ],
  };
  // FAQ rich results. Placeholder dealership details come from Admin → Settings.
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `What is the starting MSRP of the ${product.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: prices.length
            ? `The ${product.name} starts at ${formatPrice(Math.min(...prices))} MSRP${prices.length > 1 ? `, and the trims listed here reach ${formatPrice(Math.max(...prices))}` : ""}. MSRP excludes destination, taxes, title, license, registration and dealer fees.`
            : `Contact ${settings.siteName} for current ${product.name} pricing.`,
        },
      },
      {
        "@type": "Question",
        name: `Where can I test drive the ${product.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Book a test drive online or visit ${settings.siteName} at ${settings.address}. Call ${settings.uan} to reach our sales team.`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd} />
      <JsonLd data={faqLd} />
      <div className="container-site flex flex-wrap items-center justify-between gap-3 pt-[22px]">
        <nav className="text-[13px] text-ink-faint">
          <Link href="/products" className="font-semibold text-ink-muted">Products</Link>
          <span className="text-[#C8D0DC]"> / </span>{catName}
          <span className="text-[#C8D0DC]"> / </span><span className="font-semibold text-ink">{product.name}</span>
        </nav>
        <div className="flex items-center gap-2">
          {prev && (
            <Link href={`/product/${prev.slug}`} aria-label={`Previous: ${prev.name}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-bold text-ink-soft transition hover:border-brand-blue hover:text-brand-blue">
              ← <span className="hidden sm:inline">{prev.name}</span>
            </Link>
          )}
          {next && (
            <Link href={`/product/${next.slug}`} aria-label={`Next: ${next.name}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-bold text-ink-soft transition hover:border-brand-blue hover:text-brand-blue">
              <span className="hidden sm:inline">{next.name}</span> →
            </Link>
          )}
        </div>
      </div>

      {product.status === "DISCONTINUED" && (
        <div className="container-site pt-4">
          <div className="flex items-center gap-3 rounded-xl border border-brand-primary/25 bg-brand-primary/[.06] px-5 py-3.5 text-[14px] font-semibold text-brand-primary">
            <span className="grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-brand-primary text-[11px] font-bold text-white">!</span>
            This model has been discontinued. Contact us about remaining stock or a suitable alternative.
          </div>
        </div>
      )}

      <section className="container-site grid grid-cols-1 items-start gap-[38px] pt-[18px] lg:grid-cols-[1.1fr_.9fr]">
        <ProductGallery images={product.images ?? []} blur={product.blur ?? []} name={product.name} category={catName} colors={colors} />

        <div>
          <div className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-brand-blue">{catName} · {product.tag}</div>
          <h1 className="mt-2 font-display text-[clamp(30px,4vw,42px)] font-black tracking-tight text-ink">{product.name}</h1>
          <div className="mt-3.5 flex items-baseline gap-2">
            <span className="text-[13px] text-ink-muted">Starting at</span>
            <span className="font-display text-[28px] font-extrabold text-brand-primary">{formatPrice(product.startPrice)}</span>
          </div>
          <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">{product.desc}</p>


          {/* Cash / Finance / Lease switch with live estimates (US) */}
          <PaymentEstimator
            name={product.name}
            brand={product.category}
            trims={product.variants.map((v) => ({ name: v.name, price: v.price }))}
          />
          <p className="mt-3 text-[13px] text-ink-muted">
            Compare every model on the <Link href="/financing#calculator" className="font-semibold text-brand-blue hover:underline">financing page</Link>.
          </p>
          {product.brochure && (
            <a href={product.brochure} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-bold text-brand-blue">
              ⭳ Download brochure (PDF)
            </a>
          )}
        </div>
      </section>

      {/* announcement ticker, managed per car from the admin panel */}
      {(product.specs?.announcement?.enabled ?? true) && (
        <div className="mt-[54px]">
          <TagMarquee
            phrases={
              product.specs?.announcement?.phrases?.length
                ? product.specs.announcement.phrases
                : [
                    product.name,
                    product.tag || "Luxury, refined",
                    product.startPrice > 0 ? `MSRP from ${formatPrice(product.startPrice)}` : "Contact us for pricing",
                    ...product.features.slice(0, 3),
                    "Book a test drive today",
                  ]
            }
          />
        </div>
      )}

      {product.features.length > 0 && (
        <section className="container-site pt-[54px]">
          <div className="eyebrow">Specifications</div>
          <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink">Key features</h2>
          <div className="mt-6">
            <FeatureHighlights features={product.features} />
          </div>
          <p className="mt-3 text-xs text-ink-muted">Features vary by trim and model year. Please confirm the exact specification with our sales team.</p>
        </section>
      )}

      {comparison && comparison.columns.length > 0 && (
        <section className="container-site pt-[54px]">
          {comparison.columns.length === 1 ? (
            <>
              <div className="eyebrow">Everything included</div>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink">What the {product.name} comes with</h2>
            </>
          ) : (
            <>
              <div className="eyebrow">Which one is right for you?</div>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-ink">Compare {product.name} trims</h2>
            </>
          )}
          <div className="mt-6">
            <VariantComparison columns={comparison.columns} groups={comparison.groups} note={comparison.note} />
          </div>
        </section>
      )}


      {related.length > 0 && (
        <section className="container-site pb-20 pt-[60px]">
          <h2 className="mb-[22px] font-display text-2xl font-extrabold tracking-tight text-ink">More from {catName}</h2>
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, idx) => (
              <Reveal key={p.slug} delay={idx * 40}><ProductCard product={p} /></Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
