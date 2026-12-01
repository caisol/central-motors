import type { Category } from "./types";

// One category per brand. Brand names are trademarks of their owners; this is a demo template.
export const categories: Category[] = [
  { slug: "bmw", name: "BMW", glyph: "B", blurb: "Popular BMW sedans, SUVs and electric models sold new in the US." },
  { slug: "mercedes-benz", name: "Mercedes-Benz", glyph: "M", blurb: "Best-selling Mercedes-Benz SUVs, sedans and EVs in the US." },
  { slug: "audi", name: "Audi", glyph: "A", blurb: "Audi's most popular US models, from compact SUVs to e-tron." },
  { slug: "lexus", name: "Lexus", glyph: "L", blurb: "Top-selling Lexus SUVs, sedans and hybrids in the US." },
];
