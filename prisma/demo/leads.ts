/**
 * Demo leads for the admin dashboard and Inquiries screens.
 *
 * Inserts ~37 Submission rows whose dates are relative to the moment this runs
 * (spread over the last ~6 weeks, with rows today, this week and last week), so
 * "Leads this week", "vs last week", "New inquiries", "Popular cars" and
 * "Recent Inquiries" always have data.
 *
 * Every row carries `payload.demo === true`. Re-running first deletes only rows
 * with that marker, so real leads are never touched.
 *
 * Payloads mirror what the public forms post (see src/lib/leads.ts saveSubmission):
 *   - "quote"      → /online-inquiry (SubmitForm → /api/inquiry, kind "inquiry")
 *   - "testdrive"  → homepage TestDriveStrip (→ /api/inquiry, kind "inquiry")
 *   - "contact"    → /contact (SubmitForm → /api/contact, kind "contact")
 *   - "appointment"→ no public form writes this kind today; fields follow the
 *                    appointment label map in src/lib/email.ts.
 * Phone numbers use the fictional 555-01xx range; emails use example.com.
 */
import type { Prisma, PrismaClient, SubmissionStatus } from "@prisma/client";
import vehicles from "../../src/data/vehicles.json";

type Source = "quote" | "testdrive" | "contact" | "appointment";

type When = { minsAgo: number } | { days: number; utcHour: number; min: number };

type DemoLead = {
  when: When;
  src: Source;
  first: string;
  last: string;
  /** Area code + last two digits of the fictional 555-01xx line. */
  tel: [area: string, xx: string];
  status: SubmissionStatus;
  /** vehicles.json slug; stored as the product NAME, same as the quote form. */
  model?: string;
  zip?: string;
  method?: "Phone call" | "Text message" | "Email";
  intent?: string;
  consent?: boolean;
  message?: string;
  /** appointment-only fields */
  registration?: string;
  serviceType?: string;
  apptInDays?: number;
};

const LEADS: DemoLead[] = [
  /* ---- today ---------------------------------------------------------- */
  {
    when: { minsAgo: 25 }, src: "quote", first: "Marcus", last: "Johnson", tel: ["212", "14"], status: "NEW",
    model: "bmw-x5", zip: "10023", method: "Phone call", consent: true,
    message: "Looking at an X5 xDrive40i. Do you have one on the lot I could see this Saturday? I'd also like a number on my 2021 Audi Q5 as a trade.",
  },
  { when: { minsAgo: 110 }, src: "testdrive", first: "Priya", last: "Patel", tel: ["646", "27"], status: "NEW", model: "lexus-rx" },
  {
    when: { minsAgo: 195 }, src: "contact", first: "Daniel", last: "Kim", tel: ["718", "33"], status: "NEW",
    method: "Email", intent: "Service", consent: false,
    message: "My 2022 C 300 has had the check engine light on since yesterday. It drives fine. Can I bring it in Thursday morning, or should I not drive it?",
  },

  /* ---- earlier this week (1–6 days ago) ------------------------------- */
  {
    when: { days: 1, utcHour: 15, min: 12 }, src: "quote", first: "Sofia", last: "Ramirez", tel: ["201", "41"], status: "NEW",
    model: "lexus-rx", zip: "07030", method: "Email", consent: true,
    message: "What would a 36-month lease on the RX 350h Premium AWD look like with $4,000 down and 10k miles a year? My credit score is around 760.",
  },
  {
    when: { days: 1, utcHour: 19, min: 48 }, src: "contact", first: "Ethan", last: "Goldberg", tel: ["914", "52"], status: "IN_PROGRESS",
    method: "Text message", intent: "Trade-in appraisal", consent: true,
    message: "I have a 2020 BMW X3 xDrive30i, 48k miles, clean title, one owner. What would you offer for it? I can text photos.",
  },
  { when: { days: 2, utcHour: 14, min: 5 }, src: "testdrive", first: "Aisha", last: "Williams", tel: ["917", "08"], status: "NEW", model: "mercedes-benz-glc" },
  {
    when: { days: 2, utcHour: 21, min: 37 }, src: "quote", first: "Kevin", last: "Nguyen", tel: ["516", "63"], status: "IN_PROGRESS",
    model: "bmw-x5", zip: "11530", method: "Email", consent: false,
    message: "Interested in the X5 xDrive50e plug-in. How much electric range does it really get in winter, and are there any lease credits this month?",
  },
  {
    when: { days: 3, utcHour: 16, min: 20 }, src: "appointment", first: "Rachel", last: "O'Brien", tel: ["212", "71"], status: "IN_PROGRESS",
    model: "bmw-3-series", registration: "LKW 4821", serviceType: "Oil change & inspection", apptInDays: 5,
    message: "Car is due for its oil service and the brake wear light just came on. Can you check the rear pads at the same visit?",
  },
  {
    when: { days: 3, utcHour: 22, min: 3 }, src: "quote", first: "Jamal", last: "Carter", tel: ["718", "19"], status: "NEW",
    model: "audi-q5", zip: "11215", method: "Text message", consent: true,
    message: "Do you have a Q5 Sportback 2.0T quattro in stock, or would it be a factory order? If ordering, roughly how long is the wait?",
  },
  {
    when: { days: 4, utcHour: 17, min: 41 }, src: "contact", first: "Mei", last: "Chen", tel: ["646", "85"], status: "RESOLVED",
    method: "Email", intent: "Financing or leasing", consent: false,
    message: "First luxury car purchase for me. I'm pre-approved through my credit union. Can I use that loan with you, or do you only work with your own lenders?",
  },
  { when: { days: 5, utcHour: 15, min: 26 }, src: "testdrive", first: "Carlos", last: "Mendoza", tel: ["201", "90"], status: "IN_PROGRESS", model: "bmw-x5" },
  {
    when: { days: 6, utcHour: 20, min: 14 }, src: "quote", first: "Hannah", last: "Schultz", tel: ["914", "36"], status: "IN_PROGRESS",
    model: "mercedes-benz-glc", zip: "10583", method: "Phone call", consent: true,
    message: "Can you send an out-the-door price on a GLC 300 4MATIC with the premium package? I'm comparing quotes from two dealers.",
  },

  /* ---- last week (8–13 days ago) -------------------------------------- */
  {
    when: { days: 8, utcHour: 16, min: 55 }, src: "quote", first: "Andre", last: "Thompson", tel: ["917", "44"], status: "RESOLVED",
    model: "lexus-gx", zip: "10301", method: "Phone call", consent: true,
    message: "Is the GX 550 Overtrail still on allocation? Happy to put down a deposit. Please call after 5pm.",
  },
  {
    when: { days: 8, utcHour: 22, min: 10 }, src: "contact", first: "Olivia", last: "Bennett", tel: ["516", "22"], status: "RESOLVED",
    method: "Email", intent: "Parts", consent: false,
    message: "Looking for a set of OEM all-weather floor mats for a 2024 Lexus NX. Do you have them in stock, and what's the price?",
  },
  { when: { days: 9, utcHour: 14, min: 32 }, src: "testdrive", first: "Raj", last: "Mehta", tel: ["201", "57"], status: "RESOLVED", model: "audi-q5" },
  {
    when: { days: 10, utcHour: 18, min: 8 }, src: "quote", first: "Grace", last: "Park", tel: ["718", "60"], status: "IN_PROGRESS",
    model: "lexus-rx", zip: "11375", method: "Email", consent: true,
    message: "Considering the RX 500h F SPORT Performance AWD. How does real-world mpg compare with the 350h? Please include my 2019 RX 350 as a trade-in.",
  },
  {
    when: { days: 11, utcHour: 15, min: 47 }, src: "quote", first: "Tyler", last: "Brooks", tel: ["646", "03"], status: "NEW",
    model: "bmw-x3", zip: "07601", method: "Text message", consent: true,
    message: "Any demo or ex-loaner X3 M50 xDrive models for sale? Looking for something under new MSRP.",
  },
  {
    when: { days: 11, utcHour: 20, min: 30 }, src: "appointment", first: "Fatima", last: "Hassan", tel: ["212", "48"], status: "RESOLVED",
    model: "mercedes-benz-e-class", registration: "KRT 7390", serviceType: "Brake service", apptInDays: 3,
    message: "Grinding noise from the front brakes when stopping at low speed. Would like an estimate before any work is done.",
  },
  {
    when: { days: 12, utcHour: 17, min: 2 }, src: "contact", first: "Luis", last: "Herrera", tel: ["917", "77"], status: "RESOLVED",
    method: "Phone call", intent: "Certified pre-owned", consent: true,
    message: "Do you have any certified pre-owned X5s under 30k miles? My budget is around $55k.",
  },
  {
    when: { days: 13, utcHour: 21, min: 19 }, src: "quote", first: "Emily", last: "Rosen", tel: ["914", "11"], status: "IN_PROGRESS",
    model: "mercedes-benz-glc", zip: "10583", method: "Email", consent: false,
    message: "Interested in the GLC 350e 4MATIC. I can charge at home. What's the lease on 36 months, 12k miles, with zero down?",
  },

  /* ---- older (15–41 days ago) ----------------------------------------- */
  {
    when: { days: 15, utcHour: 16, min: 40 }, src: "quote", first: "Darnell", last: "Price", tel: ["718", "95"], status: "RESOLVED",
    model: "bmw-x5", zip: "11215", method: "Phone call", consent: true,
    message: "Ready to buy an X5 M60i xDrive this month if the numbers work. Please send your best price including destination and doc fees.",
  },
  { when: { days: 16, utcHour: 19, min: 6 }, src: "testdrive", first: "Natalie", last: "Wu", tel: ["646", "38"], status: "RESOLVED", model: "lexus-rx" },
  {
    when: { days: 17, utcHour: 14, min: 51 }, src: "contact", first: "Brian", last: "Murphy", tel: ["516", "84"], status: "IN_PROGRESS",
    method: "Phone call", intent: "Service", consent: true,
    message: "I picked up my car from service last Tuesday and the tire pressure warning came back on the same day. I was told it was fixed. Who can I speak to about this?",
  },
  {
    when: { days: 19, utcHour: 18, min: 23 }, src: "quote", first: "Camila", last: "Torres", tel: ["201", "29"], status: "RESOLVED",
    model: "audi-q7", zip: "07030", method: "Email", consent: false,
    message: "Need a three-row SUV for a family of five. How much cargo room is there behind the third row in the Q7 Premium Plus?",
  },
  {
    when: { days: 20, utcHour: 15, min: 9 }, src: "quote", first: "Samuel", last: "Adeyemi", tel: ["917", "62"], status: "RESOLVED",
    model: "bmw-i4", zip: "10023", method: "Email", consent: true,
    message: "How long does the i4 eDrive40 take to charge on a Level 2 home charger? Can you recommend an installer?",
  },
  { when: { days: 22, utcHour: 21, min: 44 }, src: "testdrive", first: "Lauren", last: "Fischer", tel: ["914", "75"], status: "RESOLVED", model: "mercedes-benz-glc" },
  {
    when: { days: 24, utcHour: 17, min: 15 }, src: "contact", first: "Victor", last: "Morales", tel: ["718", "02"], status: "RESOLVED",
    method: "Text message", intent: "General question", consent: true,
    message: "Are you open on Sundays? I can only come in on weekends.",
  },
  {
    when: { days: 25, utcHour: 16, min: 58 }, src: "quote", first: "Jessica", last: "Hall", tel: ["646", "91"], status: "RESOLVED",
    model: "bmw-x3", zip: "11530", method: "Email", consent: false,
    message: "What lease specials do you have on the X3 30 xDrive this month? Looking at 36 months and 12k miles a year.",
  },
  { when: { days: 26, utcHour: 22, min: 1 }, src: "testdrive", first: "Ryan", last: "Foster", tel: ["212", "86"], status: "RESOLVED", model: "bmw-x3" },
  {
    when: { days: 27, utcHour: 14, min: 34 }, src: "appointment", first: "Omar", last: "Khalil", tel: ["516", "49"], status: "RESOLVED",
    model: "lexus-rx", registration: "JMP 2054", serviceType: "Tire rotation & alignment", apptInDays: 4,
    message: "Car pulls slightly to the right on the highway. Please do a rotation and check the alignment.",
  },
  {
    when: { days: 29, utcHour: 20, min: 27 }, src: "quote", first: "Megan", last: "Sullivan", tel: ["201", "15"], status: "RESOLVED",
    model: "audi-q6-e-tron", zip: "07601", method: "Phone call", consent: true,
    message: "Comparing the Q6 e-tron quattro Premium Plus with a Lexus RZ. Can I test drive both on the same day?",
  },
  { when: { days: 31, utcHour: 15, min: 50 }, src: "testdrive", first: "Derek", last: "Washington", tel: ["917", "24"], status: "RESOLVED", model: "bmw-x5" },
  {
    when: { days: 33, utcHour: 18, min: 12 }, src: "quote", first: "Ana", last: "Silva", tel: ["718", "53"], status: "IN_PROGRESS",
    model: "mercedes-benz-c-class", zip: "11375", method: "Text message", consent: true,
    message: "I ordered a C 300 4MATIC through another location that closed. Can you take over the order, or do I need to start again?",
  },
  {
    when: { days: 35, utcHour: 16, min: 7 }, src: "contact", first: "Jonathan", last: "Weiss", tel: ["212", "67"], status: "RESOLVED",
    method: "Email", intent: "A new vehicle", consent: false,
    message: "My lease on a 2023 E 350 ends in February. What are my options if I want to move into something new a couple of months early?",
  },
  {
    when: { days: 37, utcHour: 19, min: 39 }, src: "quote", first: "Keisha", last: "Robinson", tel: ["646", "58"], status: "RESOLVED",
    model: "lexus-nx", zip: "10301", method: "Phone call", consent: true,
    message: "Interested in the NX 450h+ AWD Premium. Is there one available in white, and what is the price before tax?",
  },
  {
    when: { days: 39, utcHour: 15, min: 21 }, src: "quote", first: "Nathan", last: "Cho", tel: ["914", "80"], status: "RESOLVED",
    model: "audi-q5", zip: "10583", method: "Email", consent: false,
  },
  { when: { days: 41, utcHour: 17, min: 46 }, src: "testdrive", first: "Isabella", last: "Rossi", tel: ["516", "05"], status: "RESOLVED", model: "bmw-x5" },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function modelName(slug: string): string {
  const v = (vehicles as { slug: string; name: string }[]).find((x) => x.slug === slug);
  if (!v) throw new Error(`demo leads: unknown vehicle slug "${slug}" (not in src/data/vehicles.json)`);
  return v.name;
}

function createdAtFor(when: When, now: number): Date {
  if ("minsAgo" in when) return new Date(now - when.minsAgo * 60_000);
  // Set the time of day on (now - N days). For N >= 1 this always stays in the past.
  const d = new Date(now - when.days * DAY);
  d.setUTCHours(when.utcHour, when.min, 0, 0);
  return d;
}

function buildPayload(l: DemoLead, now: number): Record<string, string | boolean> {
  const name = `${l.first} ${l.last}`;
  const email = `${l.first}.${l.last}`.toLowerCase().replace(/[^a-z.]/g, "") + "@example.com";
  const phone = `(${l.tel[0]}) 555-01${l.tel[1]}`;
  const opt = (k: string, v: string | undefined) => (v ? { [k]: v } : {});

  switch (l.src) {
    // Homepage TestDriveStrip: posts exactly these four keys, no email.
    case "testdrive": {
      const car = modelName(l.model!);
      return { name, phone, product: car, message: `Test drive request for the ${car} (homepage test-drive strip).`, demo: true };
    }
    // /online-inquiry SubmitForm (+ derived "name" and smsConsent).
    case "quote":
      return {
        product: modelName(l.model!),
        firstName: l.first,
        lastName: l.last,
        email,
        phone,
        ...opt("zip", l.zip),
        ...opt("method", l.method),
        ...opt("message", l.message),
        name,
        smsConsent: l.consent ? "yes" : "no",
        demo: true,
      };
    // /contact SubmitForm (+ derived "name" and smsConsent).
    case "contact":
      return {
        firstName: l.first,
        lastName: l.last,
        email,
        phone,
        ...opt("method", l.method),
        ...opt("intent", l.intent),
        ...opt("message", l.message),
        name,
        smsConsent: l.consent ? "yes" : "no",
        demo: true,
      };
    // No public form posts kind "appointment"; keys follow the email.ts label map.
    case "appointment": {
      const created = createdAtFor(l.when, now);
      const date = new Date(created.getTime() + (l.apptInDays ?? 3) * DAY).toISOString().slice(0, 10);
      return {
        name,
        phone,
        email,
        model: modelName(l.model!),
        ...opt("registration", l.registration),
        date,
        ...opt("serviceType", l.serviceType),
        ...opt("message", l.message),
        demo: true,
      };
    }
  }
}

/**
 * Replaces the demo leads (rows with payload.demo === true) with a fresh set
 * dated relative to now. Returns the number of rows created.
 */
export async function seedDemoLeads(db: PrismaClient): Promise<number> {
  const now = Date.now();

  // Staff who "handled" the IN_PROGRESS / RESOLVED leads. Null if none exist.
  const staff = await db.user.findMany({
    where: { isActive: true, role: { in: ["SUPER_ADMIN", "ADMIN", "EDITOR"] } },
    orderBy: { createdAt: "asc" },
    select: { id: true },
    take: 3,
  });

  const rows: Prisma.SubmissionCreateManyInput[] = LEADS.map((l, i) => {
    const payload = buildPayload(l, now);
    const createdAt = createdAtFor(l.when, now);
    const handled = l.status !== "NEW";
    const handledAt = handled
      ? new Date(Math.min(createdAt.getTime() + (2 + ((i * 7) % 26)) * HOUR, now - 10 * 60_000))
      : null;
    const str = (k: string) => (typeof payload[k] === "string" && payload[k] ? (payload[k] as string) : null);

    // Same column mapping as saveSubmission() in src/lib/leads.ts.
    return {
      kind: l.src === "quote" || l.src === "testdrive" ? "inquiry" : l.src,
      name: str("name"),
      email: str("email"),
      phone: str("phone"),
      message: str("message"),
      productSlug: str("product") ?? str("model"),
      payload,
      status: l.status,
      handledById: handled && staff.length ? staff[i % staff.length].id : null,
      handledAt,
      createdAt,
    };
  });

  const [, created] = await db.$transaction([
    db.submission.deleteMany({ where: { payload: { path: ["demo"], equals: true } } }),
    db.submission.createMany({ data: rows }),
  ]);
  return created.count;
}
