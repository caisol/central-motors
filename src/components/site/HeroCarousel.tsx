"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  kicker: string;
  lead: string;
  big: string;
  sub: string;
  /** Full-bleed background photo. */
  image?: string | null;
  imageAlt?: string;
  /** CSS object-position used below the desktop breakpoint, where the photo is cropped to portrait. */
  mobilePosition?: string;
  tone: string;
  cta: { href: string; label: string };
  secondary?: { href: string; label: string };
};

const INTERVAL = 6000;
const SWIPE_MIN = 48; // px of mostly-horizontal travel that counts as a swipe

const TONES: Record<string, { glow: string; accent: string; rim: string }> = {
  warm: { glow: "rgba(255,150,64,.32)", accent: "#FFB068", rim: "rgba(255,196,140,.5)" },
  cool: { glow: "rgba(52,131,224,.40)", accent: "#8FBEF7", rim: "rgba(150,196,255,.55)" },
  green: { glow: "rgba(60,200,150,.30)", accent: "#83E6BC", rim: "rgba(150,240,205,.5)" },
};

// Subtle film grain, kills the flat "digital paste" look.
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1); // 1 = forward, -1 = back
  const paused = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const many = n > 1;

  const go = useCallback(
    (idx: number, d = 1) => {
      setDir(d);
      setI(((idx % n) + n) % n);
    },
    [n],
  );

  useEffect(() => {
    if (!many) return; // single creative → static, no auto-scroll
    const t = setInterval(() => {
      if (!paused.current && document.visibilityState !== "hidden") {
        setDir(1);
        setI((v) => (v + 1) % n);
      }
    }, INTERVAL);
    return () => clearInterval(t);
  }, [many, n, i]);

  if (!n) return null;

  return (
    <section
      className="relative isolate grid min-h-[580px] touch-pan-y grid-cols-1 overflow-hidden bg-brand-darker text-white sm:min-h-[700px] lg:min-h-[760px]"
      // Pause on mouse hover only: a tap would otherwise stop the slider for good on touch screens.
      onPointerEnter={(e) => e.pointerType === "mouse" && (paused.current = true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && (paused.current = false)}
      onTouchStart={(e) => {
        touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start || !many) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        const d = dx < 0 ? 1 : -1;
        go(i + d, d);
      }}
    >
      {/* ── shared base backdrop (never changes) ─────────────── */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="hero-bg absolute inset-0 bg-[radial-gradient(130%_120%_at_74%_20%,#0a2c70_0%,#061844_48%,#040e26_100%)]" />
        <div className="absolute -bottom-56 -left-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgb(var(--c-accent)/.16),transparent_65%)] animate-glow" />
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:30px_30px]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_95%_at_50%_42%,transparent_52%,rgba(2,7,20,.8)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(to_top,rgba(1,6,20,.9),transparent)]" />
        <div className="absolute inset-0 opacity-[.06] mix-blend-overlay" style={{ backgroundImage: NOISE }} />
      </div>

      {/* ── slide layers (crossfade + cinematic zoom) ────────── */}
      {slides.map((s, idx) => {
        const active = idx === i;
        const tone = TONES[s.tone] ?? TONES.cool;
        const Heading = idx === 0 ? "h1" : "h2"; // one h1 per page
        return (
          <div
            key={idx}
            aria-hidden={!active}
            className={cn(
              "relative min-w-0 [grid-area:1/1] transition-[opacity,transform,filter] duration-[900ms] ease-[cubic-bezier(.22,.61,.36,1)] will-change-[opacity,transform]",
              active ? "z-[1] opacity-100 blur-0" : "z-0 opacity-0 blur-[6px]",
            )}
            style={{ transform: active ? "scale(1)" : `scale(1.05) translateX(${dir * 3}%)` }}
          >
            {/* full-bleed photo with a slow cinematic zoom */}
            {s.image && (
              <div className={cn("absolute inset-0", active && "animate-hero-zoom")}>
                <Image
                  src={s.image}
                  alt={s.imageAlt ?? ""}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  quality={80}
                  className="object-cover [object-position:var(--pos)] lg:object-center"
                  style={{ "--pos": s.mobilePosition ?? "center" } as React.CSSProperties}
                />
              </div>
            )}
            {/* tone spotlight */}
            <div
              className="hero-glow absolute right-[4%] top-[2%] h-[600px] w-[600px] rounded-full opacity-60 blur-[8px] animate-glow"
              style={{ background: `radial-gradient(circle, ${tone.glow}, transparent 66%)` }}
            />

            {/* legibility scrim */}
            <div className="absolute inset-0 z-[2] bg-[linear-gradient(to_bottom,rgba(4,10,20,.86),rgba(4,10,20,.74)_58%,rgba(4,10,20,.56)_78%,rgba(4,10,20,.36))] lg:bg-[linear-gradient(to_right,rgba(4,10,20,.92)_8%,rgba(4,10,20,.74)_40%,rgba(4,10,20,.1)_76%)]" />

            {/* content */}
            <div className="relative z-[3] mx-auto flex w-full max-w-[1500px] flex-col justify-start px-6 pb-24 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:min-h-[760px] lg:justify-center lg:px-14 lg:pb-24 lg:pt-24">
              <div className={cn("max-w-[340px] sm:max-w-[520px]", active ? "pointer-events-auto" : "pointer-events-none")}>
                <div className={cn("hero-kicker text-[12.5px] font-bold uppercase tracking-[0.22em]", active && "animate-hero-reveal")} style={{ color: tone.accent, animationDelay: "120ms" }}>
                  {s.kicker}
                </div>
                <Heading className="mt-3 font-display font-black uppercase leading-[.92] tracking-tight">
                  {idx === 0 && <span className="sr-only">New BMW, Mercedes-Benz, Audi and Lexus vehicles at our dealership. </span>}
                  <span className={cn("hero-lead block text-[clamp(20px,2.4vw,30px)] text-white/85", active && "animate-hero-reveal")} style={{ animationDelay: "220ms" }}>
                    {s.lead}
                  </span>
                  <span className={cn("mt-0.5 block text-[clamp(38px,4.8vw,64px)] text-white [text-shadow:0_14px_50px_rgba(0,0,0,.5)]", active && "animate-hero-rise")} style={{ animationDelay: "320ms" }}>
                    {s.big}
                  </span>
                </Heading>
                <p className={cn("mt-3 max-w-[400px] text-[14px] leading-relaxed text-ondark [text-shadow:0_2px_10px_rgba(0,0,0,.5)] sm:text-[15px] lg:mt-4", active && "animate-hero-reveal")} style={{ animationDelay: "430ms" }}>
                  {s.sub}
                </p>
                <div className={cn("mt-5 flex flex-wrap items-center gap-3 lg:mt-7", active && "animate-hero-reveal")} style={{ animationDelay: "530ms" }}>
                  <Link
                    href={s.cta.href}
                    tabIndex={active ? undefined : -1}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-7 py-3.5 text-[15px] font-bold text-white shadow-cta transition hover:bg-brand-primary-dk"
                  >
                    {s.cta.label} →
                  </Link>
                  {s.secondary && (
                    <Link
                      href={s.secondary.href}
                      tabIndex={active ? undefined : -1}
                      className="inline-flex items-center rounded-full border border-white/30 bg-white/[.06] px-6 py-3.5 text-[15px] font-bold text-white backdrop-blur-sm transition hover:bg-white/[.16]"
                    >
                      {s.secondary.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* ── controls (only when >1 creative) ─────────────────── */}
      {many && (
        <>
          <button onClick={() => go(i - 1, -1)} aria-label="Previous" className="absolute left-4 top-1/2 z-[5] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/5 text-lg text-white backdrop-blur-sm transition hover:bg-white/15 lg:grid">‹</button>
          <button onClick={() => go(i + 1, 1)} aria-label="Next" className="absolute right-4 top-1/2 z-[5] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/5 text-lg text-white backdrop-blur-sm transition hover:bg-white/15 lg:grid">›</button>
          <div className="absolute inset-x-0 bottom-7 z-[5] flex items-center justify-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => go(idx, idx > i ? 1 : -1)}
                aria-label={`Slide ${idx + 1}`}
                className="group grid h-6 w-6 place-items-center"
              >
                <span className={cn("h-[7px] rounded-full transition-all duration-300", idx === i ? "w-8 bg-brand-primary" : "w-[7px] bg-white/35 group-hover:bg-white/60")} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
