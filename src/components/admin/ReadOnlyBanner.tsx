"use client";

import { useSearchParams } from "next/navigation";

/**
 * Shown on every admin page for the read-only demo account (VIEWER role).
 * After a refused save the server redirects back with ?readonly=1, and the
 * banner then says clearly that nothing was saved.
 */
export default function ReadOnlyBanner({ contact }: { contact: string }) {
  const refused = useSearchParams().get("readonly") === "1";
  return (
    <div
      role={refused ? "alert" : "note"}
      className={`border-b px-5 py-3 text-[13px] leading-relaxed sm:px-8 ${
        refused ? "border-amber-300 bg-amber-50 text-amber-900" : "border-brand-accent/25 bg-brand-accent/[.07] text-ink-soft"
      }`}
    >
      <strong className="font-bold text-ink">{refused ? "Not saved. " : "Read-only demo. "}</strong>
      {refused
        ? "This demo account cannot change anything, so the demo stays the same for every visitor. "
        : "You can open every page, but saving, deleting and uploading are switched off so the demo stays the same for every visitor. "}
      Want a full demo with editing turned on? Contact us at{" "}
      <a href={`mailto:${contact}`} className="font-semibold text-brand-blue underline-offset-2 hover:underline">
        {contact}
      </a>
      .
    </div>
  );
}
