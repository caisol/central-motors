import type { Metadata } from "next";
import { Archivo, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cookies, headers } from "next/headers";
import { settings } from "@/data";
import { getSettings } from "@/data/db";
import { DEFAULT_THEME, THEME_COOKIE, THEME_HEADER, isTheme, type ThemeId } from "@/lib/themes";

// Archivo (display) + Inter (body).
const display = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

// Playfair Display: serif headings for the luxury theme only. Not preloaded, so the
// browser downloads it only when a luxury page uses it.
const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const BRANDS = "BMW, Mercedes-Benz, Audi & Lexus";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${settings.siteName} | ${BRANDS}`,
    template: `%s | ${settings.siteName}`,
  },
  description:
    "[Dealership Name] is a multi-brand luxury dealership template for BMW, Mercedes-Benz, Audi and Lexus: new vehicles, certified pre-owned, financing and leasing, trade-in appraisal, service, parts and collision repair. All details are placeholders.",
  keywords: [
    "luxury car dealership", "BMW dealer", "Mercedes-Benz dealer", "Audi dealer", "Lexus dealer",
    "certified pre-owned", "car financing", "car leasing", "trade-in appraisal", "service center",
    "OEM parts", "collision center", "New York car dealer",
  ],
  applicationName: settings.siteName,
  category: "automotive",
  icons: {
    icon: [{ url: "/brand/mark.svg", type: "image/svg+xml" }],
    apple: "/brand/mark.svg",
    shortcut: "/brand/mark.svg",
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: settings.siteName,
    locale: "en_US",
    url: siteUrl,
    title: `${settings.siteName} | ${BRANDS}`,
    description: "New BMW, Mercedes-Benz, Audi and Lexus vehicles, certified pre-owned, financing, service and parts. Demo template with placeholder details.",
    images: [{ url: "/images/site/hero-showroom.jpg", alt: `${settings.siteName} showroom` }],
  },
  twitter: { card: "summary_large_image", title: `${settings.siteName} | ${BRANDS}` },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

/** Theme order: ?theme= (forwarded by middleware) → cookie → admin default → "classic". */
async function resolveTheme(): Promise<ThemeId> {
  const fromUrl = headers().get(THEME_HEADER);
  if (isTheme(fromUrl)) return fromUrl;
  const fromCookie = cookies().get(THEME_COOKIE)?.value;
  if (isTheme(fromCookie)) return fromCookie;
  try {
    return (await getSettings()).theme;
  } catch {
    return DEFAULT_THEME; // database unreachable: still render with the default colours
  }
}

/* Root layout: only <html>/<body> + fonts + colour theme. Public chrome lives in
 * (site)/layout; the admin panel has its own layout under /admin. */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await resolveTheme();
  return (
    <html lang="en-US" data-theme={theme} className={`${display.variable} ${body.variable} ${serif.variable} scroll-smooth`}>
      <body>{children}</body>
    </html>
  );
}
