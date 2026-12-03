"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { THEMES, THEME_COOKIE, THEME_PARAM, isTheme, type ThemeId } from "@/lib/themes";
import { cn } from "@/lib/utils";

/**
 * "Theme" button: floating bottom-left on desktop; on narrower screens it sits in its own
 * strip below the footer so it never covers forms or links. Picking a theme:
 *   - re-colours the page at once (data-theme on <html>),
 *   - remembers it in the cm_theme cookie for later visits,
 *   - puts ?theme=<id> in the address bar so the link can be shared.
 * Next to it, an "Admin" button opens the admin sign-in (or the dashboard if already signed in),
 * so a visitor exploring the template can find the back office without help.
 * Admins can hide both buttons in Admin → Settings → Appearance.
 */
const PILL =
  "flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-[13px] font-bold text-ink shadow-lift transition hover:-translate-y-0.5";

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ThemeId | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (isTheme(t)) setCurrent(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  function pick(id: ThemeId) {
    document.documentElement.dataset.theme = id;
    document.cookie = `${THEME_COOKIE}=${id}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    const url = new URL(window.location.href);
    url.searchParams.set(THEME_PARAM, id);
    window.history.replaceState(window.history.state, "", url);
    setCurrent(id);
    setOpen(false);
  }

  return (
    <div
      ref={box}
      className="relative z-[150] border-t border-white/[.08] bg-brand-darker px-5 py-4 print:hidden sm:px-8 lg:fixed lg:bottom-5 lg:left-5 lg:border-0 lg:bg-transparent lg:p-0"
    >
      {open && (
        <div
          role="radiogroup"
          aria-label="Site theme"
          className="absolute bottom-[68px] left-5 w-[268px] sm:left-8 lg:bottom-[56px] lg:left-0 rounded-2xl border border-line bg-white p-2 shadow-liftlg"
        >
          <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Choose a theme</div>
          {THEMES.map((t) => {
            const active = current === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => pick(t.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition",
                  active ? "bg-paper ring-1 ring-line" : "hover:bg-paper",
                )}
              >
                <span aria-hidden className="flex shrink-0 -space-x-1.5">
                  {t.swatch.map((c) => (
                    <span key={c} className="h-6 w-6 rounded-full border-2 border-white shadow-card" style={{ background: c }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-bold text-ink">{t.label}</span>
                  <span className="block text-[12px] leading-snug text-ink-muted">{t.description}</span>
                </span>
                {active && <span aria-hidden className="text-[15px] font-black text-brand-primary">✓</span>}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Change site theme" className={PILL}>
          <span aria-hidden className="h-4 w-4 rounded-full bg-[conic-gradient(rgb(var(--c-primary))_0_33%,rgb(var(--c-dark))_0_66%,rgb(var(--c-accent))_0)]" />
          Theme
        </button>
        <Link href="/admin/login" aria-label="Open the admin panel" className={PILL}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-brand-primary" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Admin
        </Link>
      </div>
    </div>
  );
}
