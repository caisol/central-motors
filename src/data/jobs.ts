import type { Job } from "./types";

// Demo openings. Seeded by slug (see prisma/seed.ts); a row an admin has edited is never overwritten.
// `description` is HTML, the same shape the admin rich-text editor saves (p, h3, ul/li only).
// Keep the text free of "&", "<" and ">" so the plain-text previews (admin list, meta description) read cleanly.

const LOCATION = "New York, NY";

function role(r: { intro: string; pay: string; schedule: string; requirements: string[]; benefits: string[] }): string {
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  return [
    `<p>${r.intro}</p>`,
    `<h3>Pay</h3><p>${r.pay}</p>`,
    `<h3>Schedule</h3><p>${r.schedule}</p>`,
    `<h3>What you need</h3>${list(r.requirements)}`,
    `<h3>What we offer</h3>${list(r.benefits)}`,
  ].join("");
}

const FULL_BENEFITS = [
  "Medical, dental and vision insurance from day one, plus a 401(k) with company match",
  "Paid time off and paid factory training",
  "Employee pricing on vehicles, parts and service",
];

export const jobs: Job[] = [
  {
    slug: "client-advisor",
    title: "Client Advisor (Sales)",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Help guests choose the right new or certified pre-owned BMW, Mercedes-Benz, Audi or Lexus. You own the experience from first call to delivery and stay in touch long after, so clients come back and send friends.",
      pay: "$60,000–$120,000 OTE (commission plus monthly volume and CSI bonuses). Guaranteed draw of $3,500 a month for your first 90 days.",
      schedule: "Five days a week, about 45 hours, including two Saturdays a month. One fixed weekday off.",
      requirements: [
        "1+ year in sales or premium retail (automotive not required)",
        "Valid driver's license and a clean driving record",
        "Comfortable with a CRM, text and video follow-up",
        "Polished, honest communication in person and on the phone",
      ],
      benefits: [...FULL_BENEFITS, "Demo vehicle program after 6 months"],
    }),
  },
  {
    slug: "product-specialist",
    title: "Product Specialist (Product Genius)",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Be the showroom's technology expert. You walk guests through features, connected apps and driver assistance systems at delivery and by appointment, without the pressure of selling.",
      pay: "$22–$26/hr, plus a quarterly bonus tied to customer satisfaction scores.",
      schedule: "40 hours a week, Tuesday to Saturday, 9:00 am–6:00 pm.",
      requirements: [
        "Strong interest in cars and consumer technology",
        "Clear, patient way of explaining things to any audience",
        "Able to complete manufacturer product certification within 90 days",
      ],
      benefits: [...FULL_BENEFITS.slice(0, 2), "Clear path into Client Advisor or Service Advisor roles"],
    }),
  },
  {
    slug: "service-advisor",
    title: "Service Advisor",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Greet service guests, write up repair orders, explain recommended work in plain terms and keep guests updated by text and phone until pickup.",
      pay: "$65,000–$110,000 OTE (base salary plus commission on labor and parts sold).",
      schedule: "Monday to Friday, 7:00 am–6:00 pm on a rotating shift, plus one Saturday a month.",
      requirements: [
        "2+ years as a Service Advisor, ideally at a franchised dealership",
        "Working knowledge of a dealer management system (CDK, Reynolds or similar)",
        "Basic understanding of vehicle systems and maintenance schedules",
        "Organized under pressure with a busy service drive",
      ],
      benefits: [...FULL_BENEFITS, "Monthly CSI bonus"],
    }),
  },
  {
    slug: "automotive-technician",
    title: "Master Technician (ASE / Factory Certified)",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Diagnose and repair late-model luxury vehicles, from drivability and electrical faults to hybrid and EV systems. You work in a clean, climate-controlled shop with the latest factory diagnostic equipment.",
      pay: "$40–$55 per flag hour, depending on certification level. 40 flag hours a week guaranteed for your first 90 days.",
      schedule: "Monday to Friday, 7:30 am–5:00 pm. No Sundays.",
      requirements: [
        "ASE Master certification or manufacturer Master or Senior level certification",
        "5+ years of dealership technician experience",
        "Your own professional tool set",
        "Valid driver's license",
      ],
      benefits: [...FULL_BENEFITS, "Annual tool allowance and paid certification exams"],
    }),
  },
  {
    slug: "express-technician",
    title: "Lube and Express Technician (Apprentice)",
    location: LOCATION,
    type: "Internship",
    description: role({
      intro:
        "A paid 12-month apprenticeship in our express service lane. Handle oil services, tires, brakes and multi-point inspections, while a mentor technician trains you toward ASE and factory certification.",
      pay: "$19–$23/hr, with a raise at each certification you pass.",
      schedule: "40 hours a week, Monday to Saturday on a rotating schedule, 7:30 am–4:30 pm.",
      requirements: [
        "Automotive technology program graduate or current student",
        "Basic hand tools (tool program available)",
        "Valid driver's license",
      ],
      benefits: [
        "Medical, dental and vision insurance",
        "Paid ASE test fees and factory online training",
        "Path to a permanent technician role after the program",
      ],
    }),
  },
  {
    slug: "finance-manager",
    title: "Finance and Insurance Manager",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Guide clients through financing, leasing and protection products with clear, compliant presentations. You work with captive lenders, banks and credit unions to get every deal funded quickly.",
      pay: "$140,000–$220,000 OTE (commission on finance reserve and product sales).",
      schedule: "Five days a week, including Saturdays, about 50 hours.",
      requirements: [
        "2+ years as an F and I Manager at a franchised dealership",
        "Proven product penetration and a clean compliance record",
        "Experience with RouteOne or Dealertrack",
        "Able to pass a background and credit check",
      ],
      benefits: FULL_BENEFITS,
    }),
  },
  {
    slug: "parts-counter-associate",
    title: "Parts Counter Associate",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Look up, quote and sell genuine parts and accessories to technicians, retail guests and wholesale accounts, and keep the parts department organized.",
      pay: "$20–$26/hr, plus a monthly sales bonus.",
      schedule: "Monday to Friday, 8:00 am–5:00 pm, plus one Saturday a month.",
      requirements: [
        "1+ year of parts counter or warehouse experience",
        "Comfortable with electronic parts catalogs and a dealer management system",
        "Able to lift up to 50 lb",
      ],
      benefits: FULL_BENEFITS,
    }),
  },
  {
    slug: "lot-porter-detailer",
    title: "Lot Porter / Detailer",
    location: LOCATION,
    type: "Contract",
    description: role({
      intro:
        "A 6-month seasonal contract (March to August) covering our busiest months. Keep the lot and showroom guest-ready, prep vehicles for delivery and move cars between the lot, service drive and offsite storage.",
      pay: "$17–$20/hr, plus a completion bonus at the end of the contract.",
      schedule: "40 hours a week, Monday to Saturday on a rotating schedule, 8:00 am–5:00 pm. Strong performers are offered permanent roles.",
      requirements: [
        "Valid driver's license and a clean driving record",
        "Comfortable driving manual and automatic transmission vehicles",
        "Able to work outdoors in all weather",
      ],
      benefits: ["Paid weekly", "Uniforms provided", "Employee pricing on parts and service"],
    }),
  },
  {
    slug: "bdc-representative",
    title: "BDC Representative",
    location: LOCATION,
    type: "Permanent",
    description: role({
      intro:
        "Answer internet leads, calls and texts, book sales and service appointments and follow up so no guest falls through the cracks. Great first step into automotive sales.",
      pay: "$18–$22/hr, plus bonuses for every appointment that shows ($45,000–$58,000 OTE).",
      schedule: "Monday to Friday, 10:00 am–7:00 pm, plus one Saturday a month.",
      requirements: [
        "Call center, customer service or sales experience",
        "Fast, accurate typing and clear written communication",
        "Comfortable with a CRM and a phone headset all day",
      ],
      benefits: [...FULL_BENEFITS.slice(0, 2), "Paid training and a path into sales"],
    }),
  },
  {
    slug: "weekend-receptionist",
    title: "Weekend Receptionist",
    location: LOCATION,
    type: "Part-time",
    description: role({
      intro:
        "Be the first person guests meet. Greet visitors, route calls, manage the loaner key board and keep the lounge and coffee bar welcoming.",
      pay: "$17–$19/hr.",
      schedule: "Saturdays 8:30 am–6:00 pm and Sundays 11:00 am–5:00 pm (about 15 hours a week).",
      requirements: [
        "Friendly, professional phone manner",
        "Basic computer and multi-line phone skills",
        "Reliable weekend availability",
      ],
      benefits: ["Employee pricing on vehicles, parts and service", "Flexible shift swaps", "Paid sick leave"],
    }),
  },
];
