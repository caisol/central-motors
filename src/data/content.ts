// Static page content for the multi-brand luxury dealer DEMO TEMPLATE.
// Everything in [brackets] is a placeholder a real dealer must replace.

/** Footer + Terms notice. Shown on every page. */
export const TRADEMARK_NOTICE =
  "BMW, Mercedes-Benz, Audi and Lexus names and model names are trademarks of their respective owners. This website is a demonstration template and is not affiliated with, authorized or endorsed by any manufacturer. All dealership names, people, prices, phone numbers and addresses are placeholders.";

/** Sample disclaimers reused on legal pages and forms. */
export const MSRP_DISCLAIMER =
  "MSRP excludes destination and handling, taxes, title, license, registration and dealer fees. Dealer sets actual price. Sample data for demonstration only.";
export const EPA_DISCLAIMER =
  "EPA-estimated fuel economy. Actual mileage will vary with driving conditions, driving habits, vehicle maintenance and other factors.";
export const TCPA_CONSENT =
  "By checking this box, I agree that [Dealership Name] may call or text me at the number provided, including by automated technology, about vehicles, offers and services. Consent is not a condition of purchase. Message and data rates may apply. Reply STOP to opt out.";

/** Department hours (placeholder pattern; time zone to be set by the dealer). */
export const dealerHours = [
  { dept: "Sales", summary: "Mon–Fri 9:00 AM–8:00 PM · Sat 9:00 AM–6:00 PM · Sun Closed" },
  { dept: "Service", summary: "Mon–Fri 7:00 AM–6:00 PM · Sat 8:00 AM–4:00 PM · Sun Closed" },
  { dept: "Parts", summary: "Mon–Fri 7:30 AM–6:00 PM · Sat 8:00 AM–4:00 PM · Sun Closed" },
];

/** Full-bleed homepage hero: photo slides, no single model hardwired. */
export const homeHero = [
  {
    kicker: "BMW · Mercedes-Benz · Audi · Lexus",
    lead: "FOUR LUXURY BRANDS,",
    big: "ONE SHOWROOM",
    sub: "Compare new BMW, Mercedes-Benz, Audi and Lexus models side by side at [Dealership Name], with one team for sales, financing and service.",
    image: "/images/site/hero-showroom.jpg",
    imageAlt: "Luxury vehicles on a dealership showroom floor",
    mobilePosition: "28% center",
    tone: "cool",
    cta: { href: "/products", label: "Shop new vehicles" },
    secondary: { href: "/online-inquiry", label: "Get a quote" },
  },
  {
    kicker: "Test drive",
    lead: "FIND THE ONE THAT",
    big: "FITS YOU",
    sub: "Schedule a test drive of any model in our lineup. A brand specialist will have the vehicle ready when you arrive.",
    image: "/images/site/test-drive.jpg",
    imageAlt: "Driver's hands on the steering wheel of a car",
    mobilePosition: "40% center",
    tone: "warm",
    cta: { href: "/online-inquiry", label: "Schedule a test drive" },
    secondary: { href: "/products", label: "Browse models" },
  },
  {
    kicker: "Collision Center",
    lead: "REPAIRED AND",
    big: "REFINISHED",
    sub: "Accident repair, dents and color-matched paint to factory procedures, with help on your insurance claim.",
    image: "/images/site/body-shop.jpg",
    imageAlt: "White car inside a brightly lit paint booth",
    mobilePosition: "52% center",
    tone: "cool",
    cta: { href: "/after-sales/paint-body-shop", label: "Visit the Collision Center" },
    secondary: { href: "/contact", label: "Contact us" },
  },
  {
    kicker: "Service Center",
    lead: "CARE FROM",
    big: "TRAINED HANDS",
    sub: "Scheduled maintenance, diagnostics and repairs by factory-trained technicians using genuine OEM parts.",
    image: "/images/site/service-express.jpg",
    imageAlt: "Technician working on a car engine with the hood open",
    mobilePosition: "68% center",
    tone: "green",
    cta: { href: "/service-appointment", label: "Schedule service" },
    secondary: { href: "/after-sales/mechanical-workshop", label: "Service Center" },
  },
  {
    kicker: "Financing & Leasing",
    lead: "LOAN OR LEASE,",
    big: "YOUR CHOICE",
    sub: "Compare loan and lease options from brand finance partners and lenders, with approved credit. [Offer details]",
    image: "/images/news/news-3.jpg",
    imageAlt: "Handshake and car key handover in a showroom",
    mobilePosition: "40% center",
    tone: "warm",
    cta: { href: "/financing#pre-qualify", label: "Get pre-qualified" },
    secondary: { href: "/financing#calculator", label: "Estimate payments" },
  },
];

/** Homepage stats strip. The "Models in our lineup" number is replaced live from the DB. */
export const MODELS_STAT_LABEL = "Models in our lineup";
export const homeStats = [
  { num: "22", label: MODELS_STAT_LABEL },
  { num: "4", label: "Luxury brands under one roof" },
  { num: "20+", label: "Years serving New York" },
];

export const valueProps = [
  {
    icon: "certified",
    title: "Certified Pre-Owned",
    body: "Late-model vehicles inspected and backed by the manufacturer's certified program.",
    detail: "Certified pre-owned vehicles pass a multi-point inspection and carry the manufacturer's certified limited warranty. [Placeholder text: describe your CPO inventory and program terms.]",
    points: ["Multi-point inspection", "Manufacturer-backed CPO warranty", "Vehicle history report"],
  },
  {
    icon: "finance",
    title: "Financing & Leasing",
    body: "Loan and lease options through brand finance partners and lenders.",
    detail: "Our finance team compares loan and lease options from each brand's finance arm and partner lenders, with approved credit. [Offer details]",
    points: ["Loan and lease options", "Online pre-qualification", "Approved-credit terms"],
  },
  {
    icon: "exchange",
    title: "Trade-In Appraisal",
    body: "Get an estimate for your current vehicle, online or in person.",
    detail: "Tell us about your current vehicle and we'll give you an appraisal you can apply toward any new or pre-owned purchase. We handle the payoff and paperwork.",
    points: ["Online or in-person appraisal", "Apply value to any purchase", "Payoff and title handled"],
  },
  {
    icon: "workshop",
    title: "Factory-Trained Service",
    body: "Technicians trained on the brands we sell, using OEM parts.",
    detail: "Our service center handles scheduled maintenance, diagnostics and repairs with factory-trained technicians and genuine OEM parts.",
    points: ["Factory-trained technicians", "Brand diagnostic equipment", "Genuine OEM parts"],
  },
  {
    icon: "parts",
    title: "OEM Parts & Accessories",
    body: "Genuine parts and accessories for all four brands.",
    detail: "Our parts counter stocks genuine OEM parts and accessories for BMW, Mercedes-Benz, Audi and Lexus, and can order anything not on the shelf.",
    points: ["Genuine OEM parts", "Accessories for every model", "Special orders available"],
  },
  {
    icon: "bodyshop",
    title: "Collision Center",
    body: "Accident repair, dents and paint, coordinated with your insurer.",
    detail: "Our collision center repairs accident damage, dents and paint to factory specifications and works directly with your insurance company.",
    points: ["Factory repair procedures", "Color-matched paint", "Insurance claims assistance"],
  },
  {
    icon: "warranty",
    title: "Extended Protection",
    body: "Optional vehicle service contracts beyond the factory warranty.",
    detail: "Optional protection plans can extend coverage beyond the manufacturer's warranty. [Plan terms: years / miles]",
    points: ["Coverage beyond factory warranty", "Plans by term and mileage", "Honored at our service center"],
  },
  {
    icon: "roadside",
    title: "Loaner & Shuttle",
    body: "Keep moving while your vehicle is in for service.",
    detail: "Courtesy loaner vehicles and a local shuttle help you keep your day on track while we work on your vehicle. Availability is limited; reserve when you book.",
    points: ["Courtesy loaner vehicles", "Local shuttle service", "Reserve when you book"],
  },
];

/* ── Service & parts (homepage section + detail pages) ─────────── */
export const afterSales = [
  {
    icon: "workshop",
    title: "Service Center",
    body: "Scheduled maintenance, diagnostics and repairs by factory-trained technicians, with express service for quick visits.",
    href: "/after-sales/mechanical-workshop",
  },
  {
    icon: "bodyshop",
    title: "Collision Center",
    body: "Accident repair, paintless dent removal and color-matched paint, with help coordinating your insurance claim.",
    href: "/after-sales/paint-body-shop",
  },
  {
    icon: "parts",
    title: "Parts & Accessories",
    body: "Genuine OEM parts and accessories for BMW, Mercedes-Benz, Audi and Lexus, in stock or on special order.",
    href: "/parts",
  },
  {
    icon: "warranty",
    title: "Extended Protection Plans",
    body: "Optional coverage that continues after the manufacturer's warranty ends, honored at our service center.",
    href: "/after-sales/extended-warranty",
  },
];

export const workshopServices = [
  { icon: "quality", title: "Scheduled Maintenance", body: "Factory-recommended maintenance at the intervals in your owner's manual." },
  { icon: "express", title: "Express Service", body: "Oil changes, inspections and quick fixes, often while you wait." },
  { icon: "diagnostics", title: "Diagnostics", body: "Brand-specific diagnostic equipment for warning lights and drivability concerns." },
  { icon: "workshop", title: "Brakes & Suspension", body: "Brake pads, rotors and fluid, plus suspension, steering and alignment." },
  { icon: "tire", title: "Tire Center", body: "Tire sales, mounting, balancing, rotation, seasonal swaps and storage." },
  { icon: "care", title: "Heating & A/C", body: "A/C performance checks, recharge and climate system repair." },
  { icon: "diagnostics", title: "Battery & Electrical", body: "Battery testing and replacement, lighting and electrical repair." },
  { icon: "detailing", title: "Detailing", body: "Interior and exterior detailing, paint protection and ceramic coatings." },
  { icon: "roadside", title: "Loaner & Shuttle", body: "Courtesy loaner vehicles and local shuttle, subject to availability." },
];

export const bodyShopServices = [
  { icon: "bodyshop", title: "Collision Repair", body: "Structural and cosmetic accident repair following factory repair procedures." },
  { icon: "quality", title: "Paintless Dent Repair", body: "Removes door dings and hail dents without disturbing the factory paint." },
  { icon: "bodyshop", title: "Paint & Refinishing", body: "Panel or full refinishing with computerized color matching in a downdraft booth." },
  { icon: "care", title: "Scratch & Scuff Repair", body: "Fast repair of scratches, scuffs and curb rash." },
  { icon: "workshop", title: "Bumper Repair", body: "Bumper cover repair or replacement with a factory-matched finish." },
  { icon: "diagnostics", title: "Frame & Structural", body: "Frame measuring and straightening back to factory tolerances." },
  { icon: "quality", title: "Glass & Headlights", body: "Windshield replacement, sensor recalibration and headlight restoration." },
  { icon: "insurance", title: "Insurance Claims", body: "We work with your insurance company and keep you updated on the repair." },
];

export const aboutStats = [
  { num: "4", label: "Luxury brands" },
  { num: "[XX]+", label: "Years in business" },
  { num: "[XX]", label: "Service bays" },
  { num: "[X,XXX]+", label: "Vehicles delivered" },
];

/** Full service menu (services page accordion). */
export const serviceSections = [
  {
    icon: "workshop",
    title: "Service Department",
    body: "Factory-trained technicians handle scheduled maintenance, diagnostics and repairs on BMW, Mercedes-Benz, Audi and Lexus vehicles.",
    highlights: ["Factory-recommended maintenance", "Brand diagnostic equipment", "Genuine OEM parts on every repair"],
    cta: { href: "/after-sales/mechanical-workshop", label: "Visit the Service Center" },
  },
  {
    icon: "express",
    title: "Express Service",
    body: "Short-wait visits for oil changes, inspections and quick fixes, without a long appointment.",
    highlights: ["Oil and filter changes", "Multi-point inspections", "Wiper, bulb and battery replacement"],
    cta: { href: "/service-appointment", label: "Schedule express service" },
  },
  {
    icon: "parts",
    title: "Parts & Accessories",
    body: "Genuine OEM parts and accessories for sale to customers, independent shops and our own service lane.",
    highlights: ["OEM parts for all four brands", "Accessories for every model", "Special orders and wholesale"],
    cta: { href: "/parts", label: "Parts & Accessories" },
  },
  {
    icon: "bodyshop",
    title: "Collision Center",
    body: "Accident damage, dents and paint repaired to factory specifications, with help coordinating your insurance claim.",
    highlights: ["Factory repair procedures", "Color-matched refinishing", "Insurance claims assistance"],
    cta: { href: "/after-sales/paint-body-shop", label: "Get a repair estimate" },
  },
  {
    icon: "tire",
    title: "Tire Center",
    body: "Tire sales, mounting, balancing and rotation, plus seasonal tire swaps and storage.",
    highlights: ["Brand-approved tires", "Mount, balance and rotate", "Seasonal swaps and storage"],
    cta: { href: "/service-appointment", label: "Book tire service" },
  },
  {
    icon: "detailing",
    title: "Detailing",
    body: "Interior and exterior cleaning, polish, paint protection and ceramic coatings.",
    highlights: ["Interior and exterior detailing", "Paint correction and polish", "Ceramic coating packages"],
    cta: { href: "/contact", label: "Ask about detailing" },
  },
  {
    icon: "roadside",
    title: "Loaner & Shuttle",
    body: "Courtesy vehicles or a ride so you can keep moving while we work on your vehicle.",
    highlights: ["Courtesy loaner vehicles", "Local shuttle service", "Reserve when you schedule"],
    cta: { href: "/service-appointment", label: "Schedule service" },
  },
  {
    icon: "certified",
    title: "Certified Pre-Owned",
    body: "Inspected late-model vehicles backed by the manufacturer's certified pre-owned program.",
    highlights: ["Multi-point inspection", "Manufacturer CPO limited warranty", "Vehicle history report"],
    cta: { href: "/online-inquiry", label: "Ask about CPO inventory" },
  },
  {
    icon: "finance",
    title: "Financing & Leasing",
    body: "Loan and lease options through each brand's finance arm and partner lenders, with approved credit.",
    highlights: ["Loan and lease comparisons", "Pre-qualification without commitment", "[Offer details]"],
    cta: { href: "/online-inquiry", label: "Talk to our finance team" },
  },
  {
    icon: "exchange",
    title: "Trade-In Appraisal",
    body: "An online or in-person estimate of what we'll pay for your current vehicle.",
    highlights: ["Online or in-person appraisal", "Apply value to any purchase", "Loan payoff and title handled"],
    cta: { href: "/online-inquiry", label: "Value your trade" },
  },
];

/** Customer-care page facilities grid. */
export const facilities = [
  { icon: "workshop", title: "Service Drive", body: "A covered drive-through service lane where an advisor meets you at your vehicle." },
  { icon: "express", title: "Express Lane", body: "Quick maintenance visits, often completed while you wait." },
  { icon: "diagnostics", title: "Brand Diagnostics", body: "Manufacturer diagnostic equipment for each brand we service." },
  { icon: "parts", title: "Parts Counter", body: "Genuine OEM parts and accessories, in stock or on special order." },
  { icon: "care", title: "Customer Lounge", body: "[Placeholder text: describe your lounge amenities, Wi-Fi, refreshments, workspace.]" },
  { icon: "roadside", title: "Loaner Fleet", body: "Courtesy vehicles and shuttle service, subject to availability." },
];

/** Warranty overview. Real coverage varies by brand and model year: the dealer fills in each term. */
export const warrantyRows = [
  { item: "BMW new vehicle limited warranty", term: "[Manufacturer warranty: years / miles]" },
  { item: "Mercedes-Benz new vehicle limited warranty", term: "[Manufacturer warranty: years / miles]" },
  { item: "Audi new vehicle limited warranty", term: "[Manufacturer warranty: years / miles]" },
  { item: "Lexus new vehicle limited warranty", term: "[Manufacturer warranty: years / miles]" },
  { item: "Certified pre-owned limited warranty", term: "[CPO warranty: years / miles, per brand program]" },
  { item: "Extended protection plan", term: "[Plan terms: years / miles]" },
];

export const recruitProcess = [
  { n: "01", title: "Apply", body: "Submit your resume online or in person at the dealership." },
  { n: "02", title: "Phone Screen", body: "A short call with our hiring team about the role and your experience." },
  { n: "03", title: "Interview", body: "Meet the department manager and members of the team." },
  { n: "04", title: "Offer", body: "Reference and background checks, then a written offer." },
  { n: "05", title: "Onboarding", body: "Orientation and brand training to get you started." },
];

export type AlbumPhoto = { src: string; caption: string };
export type Album = { title: string; photos: AlbumPhoto[] };

export const albums: Album[] = [
  {
    title: "[Album Title]: Showroom",
    photos: [
      { src: "/images/site/hero-showroom.jpg", caption: "[Photo caption]" },
      { src: "/images/site/about-dealership.jpg", caption: "[Photo caption]" },
      { src: "/images/site/cpo.jpg", caption: "[Photo caption]" },
    ],
  },
  {
    title: "[Album Title]: Service Center",
    photos: [
      { src: "/images/site/service-workshop.jpg", caption: "[Photo caption]" },
      { src: "/images/site/service-express.jpg", caption: "[Photo caption]" },
      { src: "/images/site/tire-center.jpg", caption: "[Photo caption]" },
    ],
  },
  {
    title: "[Album Title]: Collision & Detailing",
    photos: [
      { src: "/images/site/body-shop.jpg", caption: "[Photo caption]" },
      { src: "/images/site/detailing.jpg", caption: "[Photo caption]" },
    ],
  },
  {
    title: "[Album Title]: Test Drive Event",
    photos: [
      { src: "/images/site/test-drive.jpg", caption: "[Photo caption]" },
      { src: "/images/site/hero-road.jpg", caption: "[Photo caption]" },
    ],
  },
  {
    title: "[Album Title]: Parts & Finance",
    photos: [
      { src: "/images/site/parts.jpg", caption: "[Photo caption]" },
      { src: "/images/site/finance.jpg", caption: "[Photo caption]" },
    ],
  },
];

export const ceo = {
  name: "[Team Member Name]",
  role: "General Manager",
  initials: "GM",
  message:
    "[Placeholder text: a short welcome message from your general manager about how your team treats customers, from the first visit to every service appointment after.]",
};

export const mission =
  "[Placeholder text: describe your dealership's mission in one or two sentences.]";
export const vision =
  "[Placeholder text: describe your dealership's vision in one or two sentences.]";
