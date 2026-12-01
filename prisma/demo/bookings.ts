/**
 * Demo service bookings for the admin dashboard, appointment list and calendar.
 *
 *   await seedDemoBookings(db)   // returns the number of rows created
 *
 * Dates are relative to the moment it runs (dealer time zone), so "Today's service",
 * "Bookings to review", "Upcoming bookings" and the calendar fill in whenever it is run.
 *
 * Safe to re-run: it first deletes only its own rows, matched on the exact demo
 * (name + phone) pairs below AND an @example.com (or empty) email. Real bookings are
 * never touched. Every row respects the weekly hours, blackout dates, slot length and
 * capacity, and each future slot keeps at least one free place for real test bookings.
 *
 * The slot / config / schedule logic mirrors src/server/services/bookingService.ts,
 * which cannot be imported here (it is "server-only" and uses the Next.js db client).
 */
import { randomBytes } from "crypto";
import type { AppointmentStatus, Prisma, PrismaClient } from "@prisma/client";
import vehicles from "../../src/data/vehicles.json";
import { dealerNow, zonedTimeToUtc } from "../../src/lib/timezone";
import { SERVICE_TYPES } from "../../src/server/validators/appointment";

/* ---- same helpers as bookingService.ts ------------------------------ */
const ACTIVE: AppointmentStatus[] = ["PENDING", "CONFIRMED", "CANCEL_REQUESTED"];
const DAY_MS = 86_400_000;
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** DATE column value for a "YYYY-MM-DD" string (UTC midnight), as in bookingService.toDbDate. */
const toDbDate = (dateStr: string) => new Date(`${dateStr}T00:00:00.000Z`);
const dbDateToStr = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (dateStr: string, n: number) => new Date(Date.parse(`${dateStr}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const weekdayOf = (dateStr: string) => toDbDate(dateStr).getUTCDay();

type Day = { isOpen: boolean; startTime: string; endTime: string; breakStart: string | null; breakEnd: string | null };
type Slot = { start: string; end: string };

function slotsForDay(day: Day, slotMinutes: number, gapMinutes: number): Slot[] {
  if (!day.isOpen) return [];
  const open = toMin(day.startTime);
  const close = toMin(day.endTime);
  const bStart = day.breakStart ? toMin(day.breakStart) : null;
  const bEnd = day.breakEnd ? toMin(day.breakEnd) : null;
  const slots: Slot[] = [];
  for (let s = open; s + slotMinutes <= close; s += slotMinutes + gapMinutes) {
    const e = s + slotMinutes;
    const inBreak = bStart != null && bEnd != null && s < bEnd && e > bStart;
    if (!inBreak) slots.push({ start: toHHMM(s), end: toHHMM(e) });
  }
  return slots;
}

async function loadConfig(db: PrismaClient) {
  const keys = ["bookingSlotMinutes", "bookingSlotGapMinutes", "bookingCapacity", "bookingWindowDays"];
  const rows = await db.setting.findMany({ where: { key: { in: keys } } });
  const m = Object.fromEntries(rows.map((r) => [r.key, Number(r.value)]));
  const pos = (k: string, d: number) => (Number.isFinite(m[k]) && m[k] > 0 ? m[k] : d);
  const nonNeg = (k: string, d: number) => (Number.isFinite(m[k]) && m[k] >= 0 ? m[k] : d);
  // fallbacks = bookingService CONFIG_DEFAULTS
  return {
    slotMinutes: pos("bookingSlotMinutes", 60),
    gapMinutes: nonNeg("bookingSlotGapMinutes", 0),
    capacity: pos("bookingCapacity", 2),
    windowDays: pos("bookingWindowDays", 30),
  };
}

async function loadSchedule(db: PrismaClient): Promise<Day[]> {
  const rows = await db.scheduleDay.findMany();
  return Array.from({ length: 7 }, (_, w) => {
    const r = rows.find((x) => x.weekday === w);
    // fallback = bookingService DEFAULT_DAY
    return r
      ? { isOpen: r.isOpen, startTime: r.startTime, endTime: r.endTime, breakStart: r.breakStart, breakEnd: r.breakEnd }
      : { isOpen: w !== 0, startTime: "07:00", endTime: "18:00", breakStart: null, breakEnd: null };
  });
}

function newCode(taken: Set<string>): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // same as bookingService.newCode
  for (;;) {
    const bytes = randomBytes(6);
    let s = "";
    for (let i = 0; i < 6; i++) s += alphabet[bytes[i] % alphabet.length];
    const code = `BK-${s}`;
    if (!taken.has(code)) {
      taken.add(code);
      return code;
    }
  }
}

/* ---- vehicles (from src/data/vehicles.json) ------------------------- */
type VehicleJson = { slug: string; name: string; trims: { name: string }[] };
const CATALOG = vehicles as VehicleJson[];
const MAKE_BY_PREFIX: [string, string][] = [["bmw", "BMW"], ["mercedes-benz", "Mercedes-Benz"], ["audi", "Audi"], ["lexus", "Lexus"]];

/** "2025 BMW X5 xDrive40i". Without a year/trim it returns the site's model name ("Lexus NX"), as the booking form sends. */
function car(slug: string, year?: number, trim?: string): string {
  const v = CATALOG.find((x) => x.slug === slug);
  if (!year) return v?.name ?? slug;
  const make = v?.name.split(" ")[0] ?? MAKE_BY_PREFIX.find(([p]) => slug.startsWith(p))?.[1] ?? "";
  const t = v?.trims.find((x) => x.name === trim)?.name ?? trim ?? v?.trims[0]?.name ?? "";
  return t.startsWith("AMG ") && make === "Mercedes-Benz" ? `${year} Mercedes-AMG ${t.slice(4)}` : `${year} ${make} ${t}`;
}

/* ---- the demo bookings ---------------------------------------------- */
type ServiceType = (typeof SERVICE_TYPES)[number];
const [GENERAL, OIL, BODY, DIAG, WARRANTY, TEST_DRIVE] = SERVICE_TYPES;
const CUSTOMER_CANCEL = "Cancellation requested by the customer online"; // text bookingService.selfCancelAppointment writes

type Demo = {
  /** Open-day index: 0 = today, 1 = next open day, 2 = the one after…; -1 = last open day, -2 = the one before… */
  when: number;
  /** Preferred slot start; the nearest later free slot is used if this one is full or not offered that day. */
  at: string;
  status: AppointmentStatus;
  /** Today only: status to use if the slot has already ended when the script runs. */
  ifEnded?: AppointmentStatus;
  name: string;
  phone: string;
  email: string | null;
  vehicle: string;
  plate: string | null;
  service: ServiceType;
  notes: string | null;
  adminNote?: string;
  cancelReason?: string;
};

const DEMO: Demo[] = [
  /* ---- past ~3 weeks ---- */
  { when: -1, at: "08:00", status: "COMPLETED", name: "Michael Thompson", phone: "(212) 555-0101", email: "michael.thompson@example.com", vehicle: car("bmw-x5", 2022, "X5 xDrive40i"), plate: "KDT-4821", service: GENERAL, notes: "60k mile service. Also hearing a light squeak from the front brakes when backing out of the driveway.", adminNote: "60k service done. Front pads at 3 mm, replaced pads and rotors after customer approved by phone. Cabin and engine air filters replaced." },
  { when: -1, at: "10:00", status: "COMPLETED", name: "Jennifer Ramirez", phone: "(646) 555-0102", email: "jen.ramirez@example.com", vehicle: car("mercedes-benz-glc", 2024, "GLC 300 4MATIC"), plate: "JMR-2290", service: OIL, notes: "Service B reminder came up on the dash.", adminNote: "Service B completed. Tires rotated, wiper blades replaced." },
  { when: -1, at: "14:00", status: "NO_SHOW", name: "Brian Mitchell", phone: "(718) 555-0103", email: "b.mitchell@example.com", vehicle: car("audi-q5", 2021, "Q5 2.0T quattro"), plate: "HGW-5517", service: DIAG, notes: "Battery warning light is on and the car was slow to start twice this week.", adminNote: "No show. Called at 2:20 PM and left a voicemail to rebook." },
  { when: -2, at: "07:00", status: "COMPLETED", name: "Patricia Nguyen", phone: "(917) 555-0104", email: "patricia.nguyen@example.com", vehicle: car("lexus-rx", 2023, "RX 350h Premium AWD"), plate: "LXN-7731", service: GENERAL, notes: "30,000 mile maintenance. Please check the tire pressure sensor, the light keeps coming back.", adminNote: "30k maintenance done. Faulty left rear TPMS sensor replaced under warranty." },
  { when: -2, at: "11:00", status: "CANCELLED", name: "Kevin O'Brien", phone: "(516) 555-0105", email: "kevin.obrien@example.com", vehicle: car("bmw-3-series", 2020, "330i xDrive"), plate: "FRT-3308", service: BODY, notes: "Rear bumper scrape from a parking garage. Looking for an estimate.", cancelReason: "Customer called: going through insurance first, will rebook once the claim is approved." },
  { when: -3, at: "09:00", status: "COMPLETED", name: "Sarah Goldberg", phone: "(914) 555-0106", email: "sarah.goldberg@example.com", vehicle: car("audi-q6-e-tron", 2025, "Q6 e-tron quattro Premium Plus"), plate: "EVQ-6104", service: WARRANTY, notes: "Charge port door will not open from the button. I have to use the manual release.", adminNote: "Charge port actuator replaced under factory warranty. Software updated to the latest version." },
  { when: -4, at: "08:00", status: "COMPLETED", name: "David Chen", phone: "(201) 555-0107", email: "david.chen@example.com", vehicle: car("mercedes-benz-c-class", 2022, "C 300 4MATIC"), plate: "Z47-KRP", service: OIL, notes: "Oil change and tire rotation. Car is due for state inspection next month.", adminNote: "Oil and filter changed, tires rotated. Pre-inspection check passed." },
  { when: -4, at: "13:00", status: "COMPLETED", name: "Ashley Robinson", phone: "(212) 555-0108", email: "ashley.robinson@example.com", vehicle: car("lexus-nx", 2023, "NX 350h AWD Premium"), plate: "NAR-4418", service: GENERAL, notes: "Yearly maintenance. Rattle from the passenger side of the dashboard over bumps.", adminNote: "Maintenance done. Rattle traced to a loose glove box latch, adjusted and secured." },
  { when: -5, at: "10:00", status: "NO_SHOW", name: "Robert Jackson", phone: "(973) 555-0109", email: "robert.jackson@example.com", vehicle: car("bmw-x3", 2025, "X3 30 xDrive"), plate: "Y31-HDM", service: OIL, notes: "Oil service due per the iDrive message.", adminNote: "No show. Second missed appointment, call the customer before confirming the next one." },
  { when: -6, at: "09:00", status: "COMPLETED", name: "Emily Carter", phone: "(646) 555-0110", email: "emily.carter@example.com", vehicle: car("bmw-i4", 2024, "i4 eDrive40"), plate: "ELC-2024", service: DIAG, notes: "Navigation screen goes black for a few seconds while driving, then reboots.", adminNote: "Head unit software reflashed per BMW service bulletin. Road tested 20 miles, no repeat." },
  { when: -7, at: "15:00", status: "COMPLETED", name: "Christopher Lee", phone: "(718) 555-0111", email: "chris.lee@example.com", vehicle: car("audi-q7", 2023, "Q7 Premium Plus"), plate: "KQM-9054", service: GENERAL, notes: "45k service. I will wait at the dealership, need to leave by 5 PM.", adminNote: "45k service done in 1.5 hours. Rear brakes at 4 mm, recommended at next visit." },
  { when: -8, at: "08:00", status: "CANCELLED", name: "Megan Wright", phone: "(917) 555-0112", email: "megan.wright@example.com", vehicle: car("mercedes-benz-gle", 2022, "GLE 350 4MATIC"), plate: "MWG-6672", service: GENERAL, notes: "Service A plus a quote for two new front tires.", cancelReason: "Customer is traveling for work, will rebook after the holidays." },
  { when: -9, at: "11:00", status: "COMPLETED", name: "Daniel Kim", phone: "(212) 555-0113", email: "daniel.kim@example.com", vehicle: car("lexus-tx", 2026, "TX 350 Premium AWD"), plate: "TXK-1180", service: WARRANTY, notes: "Power liftgate stops halfway and beeps.", adminNote: "Liftgate strut and sensor replaced under warranty. Recalibrated and tested." },
  { when: -10, at: "10:00", status: "COMPLETED", name: "Laura Bennett", phone: "(914) 555-0114", email: "laura.bennett@example.com", vehicle: car("audi-a5", 2021, "A5 2.0 TFSI quattro"), plate: "LBT-3392", service: OIL, notes: "Oil change. Also the check engine light came on after a cold start last week.", adminNote: "Oil changed. Code P0420 stored, catalytic converter efficiency borderline. Code cleared, recheck at next visit." },
  { when: -11, at: "14:00", status: "COMPLETED", name: "James Patterson", phone: "(516) 555-0115", email: "jim.patterson@example.com", vehicle: "2020 BMW 5 Series 530i", plate: "JPX-7745", service: BODY, notes: "Door ding and a scratch on the driver side rear door.", adminNote: "Paintless dent repair and touch-up done. Customer happy with the result." },
  { when: -12, at: "09:00", status: "NO_SHOW", name: "Nicole Adams", phone: "(201) 555-0116", email: null, vehicle: car("mercedes-benz-cla-electric", 2026, "CLA 250+ with EQ Technology"), plate: "N82-PLS", service: DIAG, notes: "My phone will not connect through Apple CarPlay.", adminNote: "No show. No answer on the phone and no voicemail set up." },
  { when: -14, at: "13:00", status: "COMPLETED", name: "Steven Harris", phone: "(718) 555-0117", email: "steven.harris@example.com", vehicle: car("lexus-gx", 2025, "GX 550 Overtrail"), plate: "GXO-5501", service: GENERAL, notes: "First maintenance visit. Also want a quote for an all-terrain tire upgrade.", adminNote: "First maintenance done. All-terrain tire quote emailed to the customer." },
  { when: -15, at: "10:00", status: "CANCELLED", name: "Rachel Foster", phone: "(646) 555-0118", email: "rachel.foster@example.com", vehicle: car("bmw-x1", 2023, "X1 xDrive28i"), plate: "RFX-2809", service: OIL, notes: "Oil change before a road trip.", cancelReason: "Cancelled at the customer's request" },
  { when: -16, at: "08:00", status: "COMPLETED", name: "Thomas Walker", phone: "(212) 555-0119", email: "tom.walker@example.com", vehicle: car("audi-q8", 2024, "Q8 55 TFSI quattro Premium Plus"), plate: "TWQ-8855", service: GENERAL, notes: "20k service and a recall check.", adminNote: "20k service done. Open software recall campaign performed." },
  { when: -18, at: "11:00", status: "COMPLETED", name: "Amanda Brooks", phone: "(914) 555-0120", email: "amanda.brooks@example.com", vehicle: car("mercedes-benz-e-class", 2025, "E 350 4MATIC Sedan"), plate: "ABE-3504", service: WARRANTY, notes: "Ambient lighting on the passenger door flickers.", adminNote: "Door lighting module replaced under warranty." },

  /* ---- today ---- */
  { when: 0, at: "07:00", status: "CONFIRMED", ifEnded: "COMPLETED", name: "Mark Sullivan", phone: "(516) 555-0121", email: "mark.sullivan@example.com", vehicle: car("bmw-x7", 2023, "X7 xDrive40i"), plate: "MSX-7040", service: OIL, notes: "Early drop-off, I will leave the key in the after-hours box.", adminNote: "Key collected from the after-hours drop box." },
  { when: 0, at: "08:00", status: "CONFIRMED", ifEnded: "COMPLETED", name: "Olivia Martinez", phone: "(201) 555-0122", email: "olivia.martinez@example.com", vehicle: car("lexus-rx", 2024, "RX 350 Premium FWD"), plate: "R19-MXL", service: GENERAL, notes: "15k mile service. I need a shuttle ride to work in Midtown.", adminNote: "Shuttle booked for 8:15 AM." },
  { when: 0, at: "09:00", status: "CONFIRMED", name: "William Turner", phone: "(917) 555-0123", email: "will.turner@example.com", vehicle: car("audi-q5", 2022, "SQ5"), plate: "WTQ-5522", service: DIAG, notes: "Check engine light after cold start, the car runs rough for the first minute.", adminNote: "Loaner reserved: Audi Q3." },
  { when: 0, at: "11:00", status: "CONFIRMED", name: "Jessica Hall", phone: "(212) 555-0124", email: "jessica.hall@example.com", vehicle: car("mercedes-benz-glc", 2025, "GLC 300 4MATIC"), plate: "JHG-3001", service: WARRANTY, notes: "Driver seat heater stopped working." },
  { when: 0, at: "14:00", status: "PENDING", name: "Andrew Scott", phone: "(718) 555-0125", email: "andrew.scott@example.com", vehicle: car("bmw-4-series", 2021, "430i xDrive Coupe"), plate: "ASB-4304", service: BODY, notes: "Small crack in the front bumper cover, looking for a repair or replace quote." },
  { when: 0, at: "16:00", status: "PENDING", name: "Stephanie Lewis", phone: "(646) 555-0126", email: null, vehicle: car("lexus-nx"), plate: null, service: TEST_DRIVE, notes: "Would like to test drive the NX 450h+ plug-in after work. Thinking about trading in my 2019 RX." },

  /* ---- next open day ---- */
  { when: 1, at: "07:00", status: "CONFIRMED", name: "Joseph Rivera", phone: "(973) 555-0127", email: "joseph.rivera@example.com", vehicle: car("mercedes-benz-gls", 2022, "GLS 450 4MATIC"), plate: "Y56-RVA", service: GENERAL, notes: "Service B and new wiper blades. The third row seat will not fold flat.", adminNote: "Wiper blades ordered, arriving before the appointment." },
  { when: 1, at: "09:00", status: "CONFIRMED", name: "Hannah Cooper", phone: "(914) 555-0128", email: "hannah.cooper@example.com", vehicle: car("audi-q3", 2024, "Q3 S line quattro"), plate: "HCQ-3318", service: OIL, notes: "Oil change and tire rotation. Also getting a low washer fluid warning." },
  { when: 1, at: "13:00", status: "PENDING", name: "Ryan Murphy", phone: "(212) 555-0129", email: "ryan.murphy@example.com", vehicle: car("bmw-3-series", 2023, "M340i xDrive"), plate: "RMB-3403", service: GENERAL, notes: "Brake fluid flush is due. Steering wheel vibrates at highway speed." },
  { when: 1, at: "15:00", status: "PENDING", name: "Lauren Price", phone: "(516) 555-0130", email: "lauren.price@example.com", vehicle: car("lexus-rz", 2025, "RZ 450e AWD"), plate: "LPZ-4500", service: DIAG, notes: "Car shows only about 160 miles of range on a full charge, it used to be around 210." },

  /* ---- next ~3 weeks ---- */
  { when: 2, at: "10:00", status: "PENDING", name: "Matthew Collins", phone: "(201) 555-0131", email: "matt.collins@example.com", vehicle: car("bmw-x5", 2024, "X5 xDrive50e"), plate: "C71-MXK", service: WARRANTY, notes: "Hybrid system warning on the dash. The car still drives normally." },
  { when: 3, at: "08:00", status: "CONFIRMED", name: "Elizabeth Morgan", phone: "(917) 555-0132", email: "liz.morgan@example.com", vehicle: car("audi-q7", 2022, "Q7 Premium"), plate: "EMQ-7007", service: GENERAL, notes: "40k service. Please check the rear brakes, they make a grinding noise.", adminNote: "Customer approved a rear brake inspection. Loaner reserved." },
  { when: 3, at: "14:00", status: "CANCEL_REQUESTED", name: "Tyler Reed", phone: "(718) 555-0133", email: "tyler.reed@example.com", vehicle: car("mercedes-benz-c-class", 2023, "AMG C 43"), plate: "TRC-4343", service: OIL, notes: "Oil change and a check of the rear tires.", cancelReason: CUSTOMER_CANCEL },
  { when: 4, at: "09:00", status: "PENDING", name: "Samantha Hughes", phone: "(646) 555-0134", email: "sam.hughes@example.com", vehicle: car("lexus-rx", 2023, "RX 350 F SPORT Handling AWD"), plate: "SHL-3505", service: GENERAL, notes: "Annual maintenance and state inspection." },
  { when: 5, at: "11:00", status: "CONFIRMED", name: "Jonathan Bailey", phone: "(212) 555-0135", email: "jon.bailey@example.com", vehicle: car("bmw-x3", 2026, "X3 M50 xDrive"), plate: "JBX-5050", service: BODY, notes: "Rock chip on the windshield and a few on the hood. Interested in paint protection film.", adminNote: "Glass vendor booked for the same morning." },
  { when: 6, at: "10:00", status: "CANCELLED", name: "Kimberly Ward", phone: "(914) 555-0136", email: "kim.ward@example.com", vehicle: car("audi-a5", 2022, "S5 3.0 TFSI quattro"), plate: "KWA-5530", service: GENERAL, notes: "30k service.", cancelReason: "Customer sold the vehicle." },
  { when: 7, at: "13:00", status: "PENDING", name: "Eric Torres", phone: "(973) 555-0137", email: "eric.torres@example.com", vehicle: car("mercedes-benz-gle", 2025, "GLE 450 4MATIC"), plate: "B24-TRS", service: DIAG, notes: "360 camera shows a black screen on the front view." },
  { when: 8, at: "08:00", status: "CONFIRMED", name: "Michelle Gray", phone: "(516) 555-0138", email: "michelle.gray@example.com", vehicle: car("lexus-tx", 2024, "TX 350"), plate: "MGT-3500", service: OIL, notes: "Oil change and cabin air filter. I will wait in the lounge." },
  { when: 9, at: "15:00", status: "CANCEL_REQUESTED", name: "Brandon Hayes", phone: "(718) 555-0139", email: "brandon.hayes@example.com", vehicle: "2020 Mercedes-Benz E-Class E 350", plate: "BHE-3500", service: GENERAL, notes: "Service A and an alignment check, the car pulls to the right.", cancelReason: CUSTOMER_CANCEL },
  { when: 10, at: "10:00", status: "PENDING", name: "Rebecca Simmons", phone: "(646) 555-0140", email: "rebecca.simmons@example.com", vehicle: car("audi-q6-e-tron", 2026, "Q6 e-tron quattro Premium"), plate: null, service: GENERAL, notes: "First service. Would also like a walkthrough of the charging settings in the app." },
  { when: 12, at: "09:00", status: "CONFIRMED", name: "Gregory Long", phone: "(201) 555-0141", email: "greg.long@example.com", vehicle: car("bmw-x5", 2021, "X5 xDrive40i"), plate: "G58-LNG", service: GENERAL, notes: "Winter tire changeover. My tires are stored here at the dealership.", adminNote: "Winter tires pulled from storage, rack B-14." },
  { when: 14, at: "11:00", status: "PENDING", name: "Natalie Perry", phone: "(917) 555-0142", email: "natalie.perry@example.com", vehicle: car("lexus-nx", 2025, "NX 350 AWD"), plate: "NPL-3502", service: OIL, notes: "First oil change. Can I get a ride to the train station?" },
  { when: 15, at: "14:00", status: "PENDING", name: "Justin Powell", phone: "(212) 555-0143", email: null, vehicle: car("mercedes-benz-gle"), plate: null, service: TEST_DRIVE, notes: "Want to drive the GLE 450 and the GLS 450 back to back before deciding." },
];

/** Rows this script owns: exact demo name + phone, and an @example.com or empty email. */
const DEMO_ROWS: Prisma.AppointmentWhereInput = {
  AND: [
    { OR: DEMO.map((d) => ({ name: d.name, phone: d.phone })) },
    { OR: [{ email: null }, { email: { endsWith: "@example.com" } }] },
  ],
};

export async function seedDemoBookings(db: PrismaClient): Promise<number> {
  const [config, schedule] = await Promise.all([loadConfig(db), loadSchedule(db)]);
  // Same "today" as the dashboard / booking engine: dealer-zone wall clock (src/lib/timezone.ts).
  const now = dealerNow();
  const today = now.dateStr;
  const nowMs = Date.now();

  const rangeFrom = addDays(today, -21);
  const rangeTo = addDays(today, Math.min(21, config.windowDays - 1));
  const blackouts = await db.blackoutDate.findMany({ where: { date: { gte: toDbDate(rangeFrom), lte: toDbDate(rangeTo) } } });
  const blackoutSet = new Set(blackouts.map((b) => dbDateToStr(b.date)));

  const slotsOn = (d: string) => (blackoutSet.has(d) ? [] : slotsForDay(schedule[weekdayOf(d)], config.slotMinutes, config.gapMinutes));
  const openDays = (from: number, to: number, step: 1 | -1) => {
    const out: string[] = [];
    for (let k = from; step > 0 ? k <= to : k >= to; k += step) {
      const d = addDays(today, k);
      if (slotsOn(d).length) out.push(d);
    }
    return out;
  };
  const past = openDays(-1, -21, -1); // past[0] = last open day
  const ahead = openDays(1, Math.min(21, config.windowDays - 1), 1); // ahead[0] = next open day
  const todayOpen = slotsOn(today).length > 0;
  if (!todayOpen) console.warn(`  demo bookings: ${today} is closed, "today" bookings moved to the next open day`);

  const dayFor = (when: number): string | undefined =>
    when < 0 ? past[-when - 1] : when === 0 ? (todayOpen ? today : ahead[0]) : ahead[when - 1];

  // Real slots may never be over-booked, and every future slot keeps a free place for test bookings.
  const perSlotLimit = config.capacity > 1 ? config.capacity - 1 : 1;

  return db.$transaction(
    async (tx) => {
      await tx.appointment.deleteMany({ where: DEMO_ROWS });

      // What real (non-demo) bookings already hold, per "date|start".
      const existing = await tx.appointment.findMany({
        where: { date: { gte: toDbDate(rangeFrom), lte: toDbDate(rangeTo) }, status: { not: "CANCELLED" } },
        select: { date: true, startTime: true, status: true },
      });
      const held = new Map<string, number>(); // non-cancelled rows (past: COMPLETED/NO_SHOW count too)
      const active = new Map<string, number>(); // PENDING / CONFIRMED / CANCEL_REQUESTED
      const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
      for (const a of existing) {
        const k = `${dbDateToStr(a.date)}|${a.startTime}`;
        bump(held, k);
        if (ACTIVE.includes(a.status)) bump(active, k);
      }
      const demoActivePerDay = new Map<string, number>();

      const confirmer = await tx.user.findFirst({
        where: { isActive: true, role: { in: ["SUPER_ADMIN", "ADMIN", "EDITOR"] } },
        orderBy: [{ role: "asc" }, { createdAt: "asc" }], // SUPER_ADMIN first (enum order)
        select: { id: true },
      });
      const taken = new Set((await tx.appointment.findMany({ select: { code: true } })).map((r) => r.code));

      const rows: Prisma.AppointmentCreateManyInput[] = [];
      const skipped: string[] = [];

      DEMO.forEach((d, i) => {
        const date = dayFor(d.when);
        if (!date) return void skipped.push(`${d.name} (no open day at index ${d.when})`);
        const isToday = date === today;
        const isPast = date < today;
        const slots = slotsOn(date);
        // ifEnded only applies once the slot is over; decide per candidate slot below.
        const statusFor = (s: Slot): AppointmentStatus => (isToday && d.ifEnded && toMin(s.end) <= now.minutes ? d.ifEnded : d.status);
        const fits = (s: Slot) => {
          const st = statusFor(s);
          const k = `${date}|${s.start}`;
          if (st === "CANCELLED") return true; // holds no place
          if ((held.get(k) ?? 0) >= config.capacity) return false;
          if (!ACTIVE.includes(st)) return true;
          if ((active.get(k) ?? 0) >= perSlotLimit) return false;
          if (!isPast) {
            const dayCap = Math.max(1, Math.floor((slots.length * config.capacity) / 3));
            if ((demoActivePerDay.get(date) ?? 0) >= dayCap) return false;
          }
          return true;
        };
        const hint = toMin(d.at);
        const ordered = [
          ...slots.filter((s) => toMin(s.start) >= hint),
          ...slots.filter((s) => toMin(s.start) < hint).reverse(),
        ];
        const slot = ordered.find(fits);
        if (!slot) return void skipped.push(`${d.name} (${date} full)`);

        const finalStatus = statusFor(slot);
        const k = `${date}|${slot.start}`;
        if (finalStatus !== "CANCELLED") bump(held, k);
        if (ACTIVE.includes(finalStatus)) {
          bump(active, k);
          if (!isPast) demoActivePerDay.set(date, (demoActivePerDay.get(date) ?? 0) + 1);
        }

        // Believable timestamps: requests arrive a few days ahead; PENDING ones are recent.
        const startMs = zonedTimeToUtc(date, slot.start).getTime();
        const endMs = zonedTimeToUtc(date, slot.end).getTime();
        const leadDays = 2 + ((i * 5) % 9);
        const bookedAt = zonedTimeToUtc(addDays(date, -leadDays), `${String(8 + (i % 11)).padStart(2, "0")}:${i % 2 ? "15" : "40"}`).getTime();
        const createdMs =
          finalStatus === "PENDING"
            ? nowMs - (2 + ((i * 7) % 46)) * 3_600_000
            : Math.min(bookedAt, startMs - DAY_MS, nowMs - (20 + ((i * 13) % 100)) * 3_600_000);
        const updatedCandidate: Record<AppointmentStatus, number> = {
          PENDING: createdMs,
          CONFIRMED: createdMs + 3 * 3_600_000,
          CANCEL_REQUESTED: createdMs + Math.max(3_600_000, (nowMs - createdMs) * 0.6),
          COMPLETED: endMs + (30 + (i % 4) * 20) * 60_000,
          NO_SHOW: startMs + 45 * 60_000,
          CANCELLED: Math.min(createdMs + DAY_MS, startMs - 3 * 3_600_000),
        };
        const updatedMs = Math.min(nowMs, Math.max(createdMs, updatedCandidate[finalStatus]));
        const wasConfirmed = finalStatus === "CONFIRMED" || finalStatus === "COMPLETED" || finalStatus === "NO_SHOW";

        rows.push({
          code: newCode(taken),
          name: d.name,
          phone: d.phone,
          email: d.email,
          vehicle: d.vehicle,
          registration: d.plate,
          serviceType: d.service,
          notes: d.notes,
          date: toDbDate(date),
          startTime: slot.start,
          endTime: slot.end,
          status: finalStatus,
          adminNote: d.adminNote ?? null,
          cancelReason: finalStatus === "CANCELLED" || finalStatus === "CANCEL_REQUESTED" ? d.cancelReason ?? CUSTOMER_CANCEL : null,
          confirmedById: wasConfirmed ? confirmer?.id ?? null : null,
          createdAt: new Date(createdMs),
          updatedAt: new Date(updatedMs),
        });
      });

      if (skipped.length) console.warn(`  demo bookings skipped: ${skipped.join("; ")}`);
      const { count } = await tx.appointment.createMany({ data: rows });
      return count;
    },
    { timeout: 30_000 },
  );
}
