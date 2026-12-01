/** Format a whole-dollar USD amount as "$48,250"; 0 → "Contact us for pricing". */
export function formatPrice(amount: number): string {
  return amount > 0
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount)
    : "Contact us for pricing";
}

/** className combiner. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Up-to-2-letter initials for avatar fallbacks. Brackets in placeholders are ignored. */
export function initials(name: string): string {
  return name
    .replace(/[[\]]/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Long date label, e.g. "July 10, 2026". */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** Short date label, e.g. "Jul 10, 2026". */
export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** tel: href from a display phone number. US 10-digit numbers get the +1 country code. */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return "tel:" + phone.replace(/[^0-9+]/g, "");
}

/** Display a phone number. US numbers are stored ready to show, e.g. "(212) 555-0100". */
export function formatTel(tel: string, _telType?: string): string {
  return tel;
}
