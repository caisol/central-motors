import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Theme colours come from CSS variables (see globals.css and src/lib/themes.ts).
        brand: {
          primary: "rgb(var(--c-primary) / <alpha-value>)", // main call-to-action
          "primary-dk": "rgb(var(--c-primary-dk) / <alpha-value>)",
          dark: "rgb(var(--c-dark) / <alpha-value>)", // headers, hero overlays
          darker: "rgb(var(--c-darker) / <alpha-value>)", // footer
          blue: "rgb(var(--c-blue) / <alpha-value>)", // links and active states on white
          accent: "rgb(var(--c-accent) / <alpha-value>)", // highlights and focus rings
          sky: "rgb(var(--c-sky) / <alpha-value>)", // light highlight on dark
        },
        // Text on dark backgrounds (footer, page heroes), tinted per theme.
        ondark: {
          DEFAULT: "rgb(var(--c-ondark) / <alpha-value>)",
          soft: "rgb(var(--c-ondark-soft) / <alpha-value>)",
          muted: "rgb(var(--c-ondark-muted) / <alpha-value>)",
          faint: "rgb(var(--c-ondark-faint) / <alpha-value>)",
        },
        // Neutrals are per theme too (luxury uses warm ivory and ink).
        ink: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          soft: "rgb(var(--c-ink-soft) / <alpha-value>)",
          muted: "rgb(var(--c-ink-muted) / <alpha-value>)",
          faint: "rgb(var(--c-ink-faint) / <alpha-value>)",
        },
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(16,22,31,.06)",
        lift: "0 16px 36px rgb(var(--c-dark) / .14)",
        liftlg: "0 18px 40px rgb(var(--c-dark) / .16)",
        cta: "0 8px 24px rgb(var(--c-primary) / .3)",
      },
      maxWidth: { site: "1240px" },
      keyframes: {
        fadeUp: { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "none" } },
        riseUp: { "0%": { opacity: "0", transform: "translateY(18px)" }, "100%": { opacity: "1", transform: "none" } },
        glowPulse: { "0%,100%": { opacity: ".5" }, "50%": { opacity: ".85" } },
        heroFloat: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-16px)" } },
        heroZoom: { "0%": { transform: "scale(1.09)" }, "100%": { transform: "scale(1)" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        heroReveal: { "0%": { opacity: "0", transform: "translateY(26px)" }, "100%": { opacity: "1", transform: "none" } },
        heroRise: { "0%": { opacity: "0", transform: "translateY(48px) scale(.94)" }, "60%": { opacity: "1" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: {
        "fade-up": "fadeUp .6s cubic-bezier(.2,.7,.3,1) both",
        "rise-up": "riseUp .6s cubic-bezier(.2,.7,.3,1) both",
        glow: "glowPulse 7s ease-in-out infinite",
        "hero-float": "heroFloat 5.5s ease-in-out infinite",
        "hero-zoom": "heroZoom 7s cubic-bezier(.2,.6,.2,1) both",
        marquee: "marquee 30s linear infinite",
        "hero-reveal": "heroReveal .7s cubic-bezier(.2,.7,.3,1) both",
        "hero-rise": "heroRise .8s cubic-bezier(.2,.7,.3,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
