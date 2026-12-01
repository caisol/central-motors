/* ────────────────────────────────────────────────────────────────
   Dealership time zone (DST-aware, Intl only, no extra packages).
   Booking dates/times are stored as the dealer's wall-clock values
   ("YYYY-MM-DD" + "HH:MM"); these helpers translate between that wall
   clock and real UTC instants. Override with DEALER_TIME_ZONE (IANA name).
   ──────────────────────────────────────────────────────────────── */

export const DEALER_TIME_ZONE = process.env.DEALER_TIME_ZONE || "America/New_York";

const partsFormatters = new Map<string, Intl.DateTimeFormat>();
function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = partsFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    partsFormatters.set(timeZone, f);
  }
  return f;
}

type WallParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

function wallParts(instant: Date, timeZone: string): WallParts {
  const out: Record<string, number> = {};
  for (const p of partsFormatter(timeZone).formatToParts(instant)) {
    if (p.type !== "literal") out[p.type] = Number(p.value);
  }
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hour: out.hour === 24 ? 0 : out.hour,
    minute: out.minute,
    second: out.second,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Offset of `timeZone` from UTC at `instant`, in ms (e.g. -4h during EDT). */
export function zoneOffsetMs(instant: Date, timeZone = DEALER_TIME_ZONE): number {
  const w = wallParts(instant, timeZone);
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** Wall-clock date/time in the dealer zone for an instant (defaults to now). */
export function dealerNow(instant: Date = new Date(), timeZone = DEALER_TIME_ZONE): {
  dateStr: string; // "YYYY-MM-DD"
  minutes: number; // minutes since local midnight
  weekday: number; // 0 = Sunday … 6 = Saturday
} {
  const w = wallParts(instant, timeZone);
  return {
    dateStr: `${w.year}-${pad(w.month)}-${pad(w.day)}`,
    minutes: w.hour * 60 + w.minute,
    weekday: new Date(Date.UTC(w.year, w.month - 1, w.day)).getUTCDay(),
  };
}

/** Today's date ("YYYY-MM-DD") in the dealer zone. */
export function dealerToday(timeZone = DEALER_TIME_ZONE): string {
  return dealerNow(new Date(), timeZone).dateStr;
}

/**
 * Convert a dealer-local date ("YYYY-MM-DD") and time ("HH:MM") to the real UTC instant.
 * Handles DST: a non-existent spring-forward time resolves forward by the gap; an
 * ambiguous fall-back time resolves to the first (daylight) occurrence.
 */
export function zonedTimeToUtc(dateStr: string, hhmm = "00:00", timeZone = DEALER_TIME_ZONE): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const off1 = zoneOffsetMs(new Date(guess), timeZone);
  let utc = guess - off1;
  const off2 = zoneOffsetMs(new Date(utc), timeZone);
  if (off2 !== off1) {
    const alt = guess - off2;
    // keep whichever candidate actually maps back to the requested wall time
    utc = zoneOffsetMs(new Date(alt), timeZone) === off2 ? alt : utc;
  }
  return new Date(utc);
}

/** Short zone label for an instant, e.g. "EST" / "EDT". */
export function zoneAbbreviation(instant: Date = new Date(), timeZone = DEALER_TIME_ZONE): string {
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
    .formatToParts(instant)
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? timeZone;
}
