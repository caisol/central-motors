import Link from "next/link";
import Image from "next/image";
import type { Settings } from "@/data";
import { dealerHours, TRADEMARK_NOTICE } from "@/data/content";
import { telHref, formatTel } from "@/lib/utils";
import type { BrandLink } from "./Header";

const SERVICE = [
  { href: "/after-sales/mechanical-workshop", label: "Service Center" },
  { href: "/after-sales/paint-body-shop", label: "Collision Center" },
  { href: "/parts", label: "Parts & Accessories" },
  { href: "/after-sales/extended-warranty", label: "Protection Plans" },
  { href: "/services", label: "All Services" },
];
const COMPANY = [
  { href: "/about", label: "About Us" },
  { href: "/management", label: "Our Team" },
  { href: "/news", label: "News" },
  { href: "/media-center", label: "Media Center" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];
const LEGAL = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/privacy#ccpa", label: "Do Not Sell or Share My Personal Information" },
  { href: "/images/ATTRIBUTION.md", label: "Photo credits" },
];

/* Proper social glyphs (stroke/fill = currentColor). */
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2.1 0-3.5 1.3-3.5 3.6V11H8.5v3h2.4v7h2.6z" /></svg>
);
const YouTubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.4-4.8zM10 15.2V8.8L15.6 12 10 15.2z" /></svg>
);
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[17px] w-[17px]"><path d="M12 21s-7-5.4-7-11a7 7 0 0 1 14 0c0 5.6-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.24 11.4 11.4 0 003.6.58 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.4 11.4 0 00.58 3.6 1 1 0 01-.24 1l-2.24 2.2z" /></svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[17px] w-[17px]"><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>
);
const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-[17px] w-[17px]"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);

export default function Footer({ settings, brands = [] }: { settings: Settings; brands?: BrandLink[] }) {
  const SOCIALS = [
    { Icon: FacebookIcon, name: "Facebook", url: `https://${settings.facebook}` },
    { Icon: InstagramIcon, name: "Instagram", url: `https://${settings.instagram}` },
    { Icon: YouTubeIcon, name: "YouTube", url: `https://${settings.youtube}` },
  ];
  const VEHICLES = [
    { href: "/products", label: "All Models" },
    ...brands.map((b) => ({ href: `/products/${b.slug}`, label: b.name })),
    { href: "/financing", label: "Financing & Leasing" },
    { href: "/financing#calculator", label: "Payment Calculator" },
    { href: "/financing#pre-qualify", label: "Get Pre-Qualified" },
  ];
  const PHONES = [
    { label: "Main", value: settings.phone },
    { label: "Sales", value: settings.uan },
    { label: "Service", value: settings.servicePhone },
    { label: "Parts", value: formatTel(settings.tel, settings.telType) },
  ].filter((p) => p.value);

  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-darker text-ondark">
      {/* brand accent line */}
      <div aria-hidden className="h-[3px] bg-gradient-to-r from-brand-primary via-brand-primary-dk to-brand-dark" />
      {/* ambience: glows + dot grid */}
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.06),transparent_65%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:28px_28px]" />

      {/* CTA strip */}
      <div className="container-site relative border-b border-white/[.08] py-9">
        <div className="flex flex-col items-center justify-between gap-5 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="font-display text-[clamp(21px,2.6vw,28px)] font-extrabold text-white">Ready when you are.</h2>
            <p className="mt-1 text-[13.5px] text-ondark-muted">Schedule a test drive or book your next service visit in under a minute.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/online-inquiry" className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-[14px] font-bold text-white shadow-cta transition hover:bg-brand-primary-dk">
              Schedule a test drive →
            </Link>
            <Link href="/service-appointment" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.06] px-6 py-3 text-[14px] font-bold text-white transition hover:bg-white/[.14]">
              Schedule service
            </Link>
          </div>
        </div>
      </div>

      {/* columns */}
      <div className="container-site relative grid grid-cols-2 gap-8 pt-12 text-center sm:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.4fr] lg:gap-8 lg:text-left">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Image src="/brand/logo-white.svg" alt={settings.siteName} width={360} height={64} unoptimized className="mx-auto h-11 w-auto lg:mx-0" />
          <p className="mx-auto mt-4 max-w-[300px] text-[13.5px] leading-relaxed text-ondark-muted lg:mx-0 lg:max-w-[260px]">
            {settings.tagline}. New vehicles, certified pre-owned, service, parts and collision repair.
          </p>
          <div className="mt-[18px] flex justify-center gap-2.5 lg:justify-start">
            {SOCIALS.map((s) => (
              <a
                key={s.name}
                href={s.url}
                aria-label={s.name}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[.06] text-ondark transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-primary hover:bg-brand-primary hover:text-white hover:shadow-cta"
              >
                <s.Icon />
              </a>
            ))}
          </div>
        </div>

        <FooterCol title="New Vehicles" links={VEHICLES} />
        <FooterCol title="Service & Parts" links={SERVICE} />
        <FooterCol title="Company" links={COMPANY} />

        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <div className="font-display text-[13px] font-bold uppercase tracking-[0.06em] text-white">Visit us</div>
          <div className="mx-auto mt-4 max-w-[340px] space-y-3.5 lg:mx-0">
            <div className="flex items-start justify-center gap-2.5 text-left lg:justify-start">
              <span className="mt-0.5 text-brand-sky"><PinIcon /></span>
              <div className="text-[13.5px] leading-relaxed text-ondark-soft">{settings.address}</div>
            </div>
            <div className="flex items-start justify-center gap-2.5 text-left lg:justify-start">
              <span className="mt-0.5 text-brand-sky"><PhoneIcon /></span>
              <div className="space-y-1">
                {PHONES.map((p) => (
                  <a key={p.label} href={telHref(p.value)} className="block text-[13.5px] text-ondark-soft transition hover:text-white">
                    <span className="inline-block w-[58px] text-ondark-faint">{p.label}</span>
                    <span className="font-semibold text-white">{p.value}</span>
                  </a>
                ))}
              </div>
            </div>
            <a href={`mailto:${settings.email}`} className="group flex items-center justify-center gap-2.5 lg:justify-start">
              <span className="text-brand-sky"><MailIcon /></span>
              <span className="text-[14px] font-semibold text-white transition group-hover:text-brand-sky">{settings.email}</span>
            </a>
            <div className="flex items-start justify-center gap-2.5 text-left lg:justify-start">
              <span className="mt-0.5 text-brand-sky"><ClockIcon /></span>
              <div className="space-y-0.5 text-[13px] leading-relaxed text-ondark-soft">
                {dealerHours.map((h) => (
                  <div key={h.dept}><span className="font-semibold text-white">{h.dept}:</span> {h.summary}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* trademark / demo notice */}
      <div className="container-site relative mt-12">
        <p className="rounded-xl border border-white/[.08] bg-white/[.03] px-5 py-4 text-[12px] leading-relaxed text-ondark-faint">{TRADEMARK_NOTICE}</p>
      </div>

      {/* bottom bar */}
      <div className="container-site relative mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/[.08] py-6 text-center text-[12.5px] text-ondark-faint lg:flex-row lg:text-left">
        <div>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</div>
        <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {LEGAL.map((l) => (
            l.href.startsWith("/images/") ? (
              <a key={l.href} href={l.href} className="transition hover:text-white">{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className="transition hover:text-white">{l.label}</Link>
            )
          ))}
        </nav>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string; badge?: string }[] }) {
  return (
    <div>
      <div className={`font-display text-[13px] font-bold uppercase tracking-[0.06em] text-white`}>{title}</div>
      <div className="mt-4 flex flex-col items-center gap-[11px] lg:items-start">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="group inline-flex items-center gap-2 text-[13.5px] text-ondark-soft transition hover:text-white">
            <span aria-hidden className="h-px w-0 bg-brand-primary transition-all duration-300 group-hover:w-3.5" />
            {l.label}
            {l.badge && (
              <span className="rounded-full bg-brand-primary px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-white">{l.badge}</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
