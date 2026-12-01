"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn, telHref } from "@/lib/utils";
import type { Settings } from "@/data";

type NavLink = { href: string; label: string };
type NavItem = NavLink & { children?: NavLink[] };
export type BrandLink = { slug: string; name: string };

function buildNav(brands: BrandLink[]): NavItem[] {
  return [
    {
      href: "/products",
      label: "New Vehicles",
      children: [{ href: "/products", label: "All models" }, ...brands.map((b) => ({ href: `/products/${b.slug}`, label: b.name }))],
    },
    {
      href: "/financing",
      label: "Financing",
      children: [
        { href: "/financing", label: "Financing & leasing" },
        { href: "/financing#calculator", label: "Payment calculator" },
        { href: "/financing#pre-qualify", label: "Get pre-qualified" },
        { href: "/financing#trade-in", label: "Value your trade" },
      ],
    },
    {
      href: "/services",
      label: "Service",
      children: [
        { href: "/services", label: "All services" },
        { href: "/after-sales/mechanical-workshop", label: "Service Center" },
        { href: "/after-sales/paint-body-shop", label: "Collision Center" },
        { href: "/after-sales/extended-warranty", label: "Extended Protection Plans" },
        { href: "/service-appointment", label: "Schedule service" },
      ],
    },
    { href: "/parts", label: "Parts" },
    {
      href: "/about",
      label: "About",
      children: [
        { href: "/about", label: "About us" },
        { href: "/management", label: "Our team" },
        { href: "/news", label: "News" },
        { href: "/media-center", label: "Media center" },
        { href: "/careers", label: "Careers" },
        { href: "/customer-care", label: "Customer care" },
      ],
    },
    { href: "/contact", label: "Contact" },
  ];
}

export default function Header({ settings, brands = [] }: { settings: Settings; brands?: BrandLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = buildNav(brands);

  useEffect(() => setOpen(false), [pathname]);
  // Lock page scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (item: NavItem) =>
    [item, ...(item.children ?? [])].some((l) => pathname === l.href || pathname.startsWith(l.href + "/"));

  return (
    <header
      className={cn(
        "site-header sticky top-0 z-[120] border-b transition-all duration-300",
        scrolled ? "border-line bg-white/90 shadow-[0_6px_20px_rgb(var(--c-dark)/.07)] backdrop-blur" : "border-transparent bg-white"
      )}
    >
      <div className="container-site flex h-[72px] items-center gap-4 xl:gap-6">
        <Link href="/" className="flex flex-shrink-0 items-center" aria-label={`${settings.siteName} home`}>
          {/* full lockup where there's room, compact mark at the tight lg range */}
          <Image src="/brand/logo.svg" alt={settings.siteName} width={360} height={64} priority unoptimized className="block h-9 w-auto lg:hidden xl:block xl:h-10" />
          <Image src="/brand/mark.svg" alt={settings.siteName} width={64} height={64} priority unoptimized className="hidden h-10 w-auto lg:block xl:hidden" />
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-center gap-[18px] lg:flex xl:ml-3.5 xl:gap-[26px]">
          {nav.map((n) =>
            n.children ? (
              <div key={n.label} className="group relative">
                <Link
                  href={n.href}
                  data-active={isActive(n)}
                  aria-haspopup="true"
                  className="navlink inline-flex items-center gap-1 whitespace-nowrap py-1 text-[13.5px] font-semibold text-[#1C2533] data-[active=true]:text-brand-blue xl:text-sm"
                >
                  {n.label}
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-3.5 w-3.5 opacity-60 transition group-hover:rotate-180 group-focus-within:rotate-180">
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <div className="invisible absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="min-w-[220px] rounded-2xl border border-line bg-white p-2 shadow-lift">
                    {n.children.map((c) => (
                      <Link
                        key={c.href + c.label}
                        href={c.href}
                        className="block rounded-lg px-3.5 py-2.5 text-[13.5px] font-semibold text-ink-soft transition hover:bg-paper hover:text-brand-blue"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={n.href}
                href={n.href}
                data-active={isActive(n)}
                className="navlink whitespace-nowrap py-1 text-[13.5px] font-semibold text-[#1C2533] data-[active=true]:text-brand-blue xl:text-sm"
              >
                {n.label}
              </Link>
            )
          )}
        </nav>

        <div className="ml-auto hidden flex-shrink-0 items-center gap-2 lg:flex xl:gap-2.5">
          <a href={telHref(settings.uan)} className="hidden whitespace-nowrap px-2 text-[13px] font-bold text-[#1C2533] transition hover:text-brand-blue 2xl:inline">
            Sales {settings.uan}
          </a>
          <Link href="/online-inquiry" className="whitespace-nowrap rounded-full border border-[#D8DEE8] px-3.5 py-2.5 text-[13px] font-bold leading-none text-[#1C2533] transition hover:border-brand-blue hover:text-brand-blue xl:px-4 xl:text-[13.5px]">
            Get a Quote
          </Link>
          <Link href="/service-appointment" className="whitespace-nowrap rounded-full bg-brand-primary px-4 py-2.5 text-[13px] font-bold leading-none text-white shadow-cta transition hover:bg-brand-primary-dk xl:px-[18px] xl:text-[13.5px]">
            Schedule Service
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={open}
          className="ml-auto flex h-[42px] w-[42px] flex-col items-center justify-center gap-1 rounded-[10px] border border-[#D8DEE8] lg:hidden"
        >
          <span className="h-0.5 w-[18px] rounded bg-[#1C2533]" />
          <span className="h-0.5 w-[18px] rounded bg-[#1C2533]" />
          <span className="h-0.5 w-[18px] rounded bg-[#1C2533]" />
        </button>
      </div>

      {/* Mobile drawer, portalled to <body>: the header's backdrop-blur would
          otherwise contain position:fixed and clip the drawer when scrolled. */}
      {open && createPortal(
        <div className="fixed inset-0 z-[300] bg-[rgba(6,17,36,.55)] backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute bottom-0 right-0 top-0 flex w-[min(86vw,340px)] flex-col overflow-y-auto bg-white p-5 shadow-[-12px_0_40px_rgba(0,0,0,.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <Image src="/brand/logo.svg" alt={settings.siteName} width={360} height={64} unoptimized className="h-8 w-auto" />
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-[38px] w-[38px] place-items-center rounded-[9px] border border-line text-lg text-ink-soft">✕</button>
            </div>
            {nav.map((n) =>
              n.children ? (
                <details key={n.label} className="group border-b border-[#EEF1F5]">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-1.5 py-3 text-base font-semibold text-ink">
                    {n.label}
                    <span aria-hidden className="text-ink-faint transition group-open:rotate-180">⌄</span>
                  </summary>
                  <div className="pb-2 pl-3">
                    {n.children.map((c) => (
                      <Link key={c.href + c.label} href={c.href} className="block px-1.5 py-2 text-[14.5px] font-medium text-ink-soft">{c.label}</Link>
                    ))}
                  </div>
                </details>
              ) : (
                <Link key={n.href} href={n.href} className="border-b border-[#EEF1F5] px-1.5 py-3 text-base font-semibold text-ink">{n.label}</Link>
              )
            )}
            <Link href="/online-inquiry" className="mt-4 rounded-full border border-brand-dark py-3 text-center font-bold text-brand-dark">Get a Quote</Link>
            <Link href="/service-appointment" className="mt-2.5 rounded-full bg-brand-primary py-3 text-center font-bold text-white">Schedule Service</Link>
            <div className="mt-auto pt-6 text-[13px] text-ink-muted">
              <a href={telHref(settings.phone)} className="font-bold text-ink">{settings.phone}</a>
              <div>{settings.email}</div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
