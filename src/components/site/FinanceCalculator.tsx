"use client";

import { useState } from "react";
import PaymentEstimator from "./PaymentEstimator";

type Model = { slug: string; name: string; brand: string; brandName: string; trims: { name: string; price: number }[] };

/** Financing page: pick any model, then the same Cash / Finance / Lease estimator as the car page. */
export default function FinanceCalculator({ models }: { models: Model[] }) {
  const [slug, setSlug] = useState(models.find((m) => m.trims.some((t) => t.price > 0))?.slug ?? models[0]?.slug);
  const m = models.find((x) => x.slug === slug) ?? models[0];
  const brands = Array.from(new Set(models.map((x) => x.brandName)));
  if (!m) return null;
  return (
    <div>
      <label className="block max-w-md">
        <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-muted">Model</span>
        <select value={slug} onChange={(e) => setSlug(e.target.value)} className="field mt-0">
          {brands.map((b) => (
            <optgroup key={b} label={b}>
              {models.filter((x) => x.brandName === b).map((x) => (
                <option key={x.slug} value={x.slug}>{x.name}{x.trims.some((t) => t.price > 0) ? "" : " (contact us for pricing)"}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <PaymentEstimator key={m.slug} name={m.name} brand={m.brand} trims={m.trims} />
    </div>
  );
}
