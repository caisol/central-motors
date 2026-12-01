import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import SocialRail from "@/components/site/SocialRail";
import JsonLd from "@/components/site/JsonLd";
import ThemeSwitcher from "@/components/site/ThemeSwitcher";
import { getSettings, getCategories } from "@/data/db";

// Live settings drive the header/footer, so render dynamically.
export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Splits "1200 Harbor Point Blvd, New York, NY 10019" into schema.org address parts (best effort). */
function postalAddress(address: string) {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const [street = address, city = "", stateZip = ""] = parts;
  const m = stateZip.match(/^(.*?)\s+(\d{5}(?:-\d{4})?)$/);
  return {
    "@type": "PostalAddress",
    streetAddress: street,
    addressLocality: city || undefined,
    addressRegion: (m ? m[1] : stateZip) || undefined,
    postalCode: m ? m[2] : undefined,
    addressCountry: "US",
  };
}

/* Public-site chrome (header + footer). The admin panel deliberately sits
 * outside this group so it doesn't inherit the marketing nav. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const brands = categories.map((c) => ({ slug: c.slug, name: c.name }));

  // schema.org AutoDealer profile built from the (placeholder) settings.
  const dealerLd = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: settings.siteName,
    description: settings.tagline,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo.svg`,
    image: `${SITE_URL}/images/site/hero-showroom.jpg`,
    telephone: settings.phone,
    email: settings.email,
    address: postalAddress(settings.address),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "20:00",
      },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "18:00" },
    ],
    brand: brands.map((b) => ({ "@type": "Brand", name: b.name })),
    sameAs: [settings.facebook, settings.instagram, settings.youtube].filter(Boolean).map((u) => `https://${u}`),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={dealerLd} />
      <a href="#main" className="skip-link">Skip to content</a>
      <Header settings={settings} brands={brands} />
      <SocialRail settings={settings} />
      <main id="main" className="flex-1">{children}</main>
      <Footer settings={settings} brands={brands} />
      {settings.themeSwitcher && <ThemeSwitcher />}
    </div>
  );
}
