/**
 * Site colour themes. The colours themselves live in src/app/globals.css as CSS
 * variables under [data-theme="..."]; Tailwind's `brand-*` and `ondark-*` classes
 * read those variables, so one attribute on <html> re-colours the whole site.
 *
 * How a theme is picked (first match wins):
 *   1. ?theme=<id> in the URL   (middleware saves it in the cm_theme cookie)
 *   2. the cm_theme cookie      (the visitor's last choice)
 *   3. Admin → Settings → Appearance → default theme
 *   4. DEFAULT_THEME ("classic")
 */
export const THEMES = [
  {
    id: "classic",
    label: "Classic",
    description: "Red and navy. The original look.",
    swatch: ["#E11622", "#06245C", "#2E7BD6"],
  },
  {
    id: "modern",
    label: "Modern",
    description: "Electric blue and charcoal. Clean and cool.",
    swatch: ["#1D4ED8", "#111827", "#3B82F6"],
  },
  {
    id: "luxury",
    label: "Luxury",
    description: "Onyx black, antique gold and ivory, with serif headings.",
    swatch: ["#12100D", "#8E6B2E", "#E3CB97"],
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "classic";
export const THEME_COOKIE = "cm_theme";
export const THEME_HEADER = "x-cm-theme";
export const THEME_PARAM = "theme";

export function isTheme(v: unknown): v is ThemeId {
  return typeof v === "string" && THEMES.some((t) => t.id === v);
}
