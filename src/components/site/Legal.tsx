import type { Settings } from "@/data";
import { telHref } from "@/lib/utils";

/** Shared building blocks for the Privacy, Terms and Accessibility pages. */

export function LegalNotice() {
  return (
    <div role="note" className="rounded-[14px] border border-amber-300 bg-amber-50 px-5 py-4 text-[14px] font-semibold leading-relaxed text-amber-900">
      Sample text for a demo template. Have your legal counsel review before use.
    </div>
  );
}

export function LegalBlock({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <div id={id} className="mt-8 scroll-mt-[96px]">
      <h2 className="font-display text-xl font-extrabold text-ink">{title}</h2>
      <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-ink-muted">{children}</div>
    </div>
  );
}

export function LegalContact({ settings }: { settings: Settings }) {
  return (
    <div className="mt-3 rounded-[14px] border border-line bg-paper p-5 text-[15px]">
      <div className="font-semibold text-ink">{settings.siteName}</div>
      <div className="mt-1 text-ink-muted">{settings.address}</div>
      <div className="mt-2">
        Email:{" "}
        <a href={`mailto:${settings.email}`} className="font-semibold text-brand-blue">{settings.email}</a>
      </div>
      <div className="mt-1">
        Phone:{" "}
        <a href={telHref(settings.phone)} className="font-semibold text-brand-blue">{settings.phone}</a>
      </div>
    </div>
  );
}
