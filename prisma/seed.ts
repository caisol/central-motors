/**
 * Demo-template seed: US multi-brand luxury dealer (BMW, Mercedes-Benz, Audi, Lexus)
 * with PLACEHOLDER identity data. Source content lives in src/data/*.
 *
 *   npm run db:seed          upsert content; keeps admin-edited team/jobs/schedule/SMTP rows
 *   npm run db:reset-seed    wipe ALL demo content + leads + bookings first, then seed fresh
 *                            (keeps user accounts). Use it after pointing DATABASE_URL at a
 *                            new database to see the full demo at once.
 *
 * Email safety: SMTP rows default to the local Mailpit catcher (127.0.0.1:1026), which never
 * delivers mail. No SMTP password is ever seeded.
 */
import { PrismaClient, Role, TeamGroup, ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

import { products, productSpecs } from "../src/data/products";
import { categories } from "../src/data/catalog";
import { team } from "../src/data/team";
import { news } from "../src/data/news";
import { jobs } from "../src/data/jobs";
import { settings } from "../src/data/settings";
import { DEMO } from "../src/lib/demo";

const db = new PrismaClient();
const RESET = process.argv.includes("--reset") || process.env.SEED_RESET === "1";

const GROUP: Record<string, TeamGroup> = {
  "Top Management": "TOP_MANAGEMENT",
  "General Managers": "GENERAL_MANAGERS",
  Managers: "MANAGERS",
};

/** Delete demo content, leads and bookings. User accounts are kept. Order: children first. */
async function reset() {
  const counts = await db.$transaction([
    db.productImage.deleteMany(),
    db.variant.deleteMany(),
    db.feature.deleteMany(),
    db.product.deleteMany(),
    db.category.deleteMany(),
    db.newsPost.deleteMany(),
    db.teamMember.deleteMany(),
    db.job.deleteMany(),
    db.submission.deleteMany(),
    db.appointment.deleteMany(),
    db.blackoutDate.deleteMany(),
    db.scheduleDay.deleteMany(),
    db.setting.deleteMany(),
    db.auditLog.deleteMany(),
  ]);
  const total = counts.reduce((n, c) => n + c.count, 0);
  console.log(`✓ reset: removed ${total} rows (users kept)`);
}

async function main() {
  if (RESET) await reset();

  /* ---- Super-admin --------------------------------------------------------- */
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("Set ADMIN_PASSWORD in .env before seeding (no default password is used).");
  const existing = await db.user.findUnique({ where: { email: adminEmail } });
  const admin = existing
    ? await db.user.update({ where: { email: adminEmail }, data: { role: Role.SUPER_ADMIN, isActive: true } })
    : await db.user.create({
        data: {
          email: adminEmail,
          name: "Site Admin",
          passwordHash: await bcrypt.hash(adminPassword, 12),
          role: Role.SUPER_ADMIN,
        },
      });
  console.log(`✓ super-admin: ${adminEmail}${existing ? " (existing, password unchanged)" : " (created)"}`);

  /* ---- Read-only demo account (VIEWER: opens every admin page, cannot save) --
   * Its login is shown on the login page on purpose. The password is reset on
   * every seed so it always matches what the page shows. */
  if (DEMO.enabled) {
    const demoData = {
      name: "Demo Visitor",
      passwordHash: await bcrypt.hash(DEMO.password, 12),
      role: Role.VIEWER,
      isActive: true,
    };
    await db.user.upsert({ where: { email: DEMO.email }, update: demoData, create: { email: DEMO.email, ...demoData } });
    console.log(`✓ demo login: ${DEMO.email} (read-only)`);
  }

  /* ---- Categories (one per brand) ----------------------------------------- */
  for (const [i, c] of categories.entries()) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, blurb: c.blurb, order: i },
      create: { slug: c.slug, name: c.name, blurb: c.blurb, order: i },
    });
  }
  console.log(`✓ categories: ${categories.map((c) => c.name).join(", ")}`);

  /* ---- Products (+ trims, features, images, specs) ------------------------ */
  for (const p of products) {
    const category = await db.category.findUnique({ where: { slug: p.category } });
    if (!category) throw new Error(`Missing category for product ${p.slug}: ${p.category}`);

    const specs = productSpecs[p.slug];
    const fields = {
      name: p.name,
      categoryId: category.id,
      tag: p.tag,
      description: p.desc,
      startPrice: p.startPrice,
      featured: p.featured,
      order: p.order,
      status: p.status === "COMING_SOON" ? ProductStatus.COMING_SOON : ProductStatus.IN_STOCK,
      brochureUrl: p.brochure ?? null,
      published: true,
      deletedAt: null,
      ...(specs ? { specs } : {}),
    };
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: fields,
      create: { slug: p.slug, ...fields },
    });

    // Replace children so re-seeding stays consistent.
    await db.variant.deleteMany({ where: { productId: product.id } });
    await db.feature.deleteMany({ where: { productId: product.id } });
    await db.productImage.deleteMany({ where: { productId: product.id } });

    await db.variant.createMany({
      data: p.variants.map((v, order) => ({ productId: product.id, name: v.name, price: v.price, order })),
    });
    await db.feature.createMany({
      data: p.features.map((label, order) => ({ productId: product.id, label, order })),
    });
    const images = p.images ?? [];
    if (images.length) {
      await db.productImage.createMany({
        data: images.map((url, order) => ({
          productId: product.id,
          url,
          alt: `${p.name}, photo ${order + 1}`,
          order,
        })),
      });
    }
  }
  const byBrand = categories.map((c) => `${c.name} ${products.filter((p) => p.category === c.slug).length}`).join(", ");
  console.log(`✓ products: ${products.length} (${byBrand})`);

  /* ---- Team (seeded into an empty table; admin-managed afterwards) -------- */
  if ((await db.teamMember.count()) === 0) {
    await db.teamMember.createMany({
      data: team.map((m, order) => ({
        name: m.name,
        title: m.title,
        group: GROUP[m.group] ?? "MANAGERS",
        phone: m.phone || null,
        order,
      })),
    });
    console.log(`✓ team: ${team.length} placeholder members`);
  } else {
    console.log(`✓ team: ${await db.teamMember.count()} existing (kept, admin-managed)`);
  }

  /* ---- Careers (upserted by slug; an admin-edited row is never overwritten) - */
  // A row still counts as "untouched demo" while its description has the old "[Add ..." placeholder
  // or its location is still "[City], [ST]". Only those rows are refreshed; missing slugs are created.
  let jobsCreated = 0;
  let jobsUpdated = 0;
  let jobsKept = 0;
  for (let order = 0; order < jobs.length; order++) {
    const j = jobs[order];
    const existing = await db.job.findUnique({ where: { slug: j.slug }, select: { description: true, location: true } });
    if (!existing) {
      await db.job.create({ data: { ...j, order, published: true } });
      jobsCreated++;
    } else if (existing.description.includes("[Add ") || existing.location === "[City], [ST]") {
      await db.job.update({
        where: { slug: j.slug },
        data: { title: j.title, location: j.location, type: j.type, description: j.description, order },
      });
      jobsUpdated++;
    } else {
      jobsKept++;
    }
  }
  console.log(`✓ jobs: ${jobsCreated} created, ${jobsUpdated} placeholder rows updated, ${jobsKept} kept (admin-edited)`);

  /* ---- News ---------------------------------------------------------------- */
  for (const n of news) {
    const data = {
      title: n.title,
      excerpt: n.excerpt,
      body: n.body,
      imageUrl: n.image ?? null,
      published: true,
      publishedAt: new Date(`${n.date}T12:00:00Z`),
      authorId: admin.id,
    };
    await db.newsPost.upsert({ where: { slug: n.slug }, update: data, create: { slug: n.slug, ...data } });
  }
  console.log(`✓ news: ${news.length}`);

  /* ---- Site identity (synced from src/data/settings.ts on every seed) ----- */
  const siteRows: Record<string, string> = {
    siteName: settings.siteName,
    tagline: settings.tagline,
    address: settings.address,
    phone: settings.phone,
    uan: settings.uan,
    tel: settings.tel,
    telType: settings.telType,
    fax: settings.fax,
    email: settings.email,
    email2: settings.email2 ?? "",
    servicePhone: settings.servicePhone,
    warrantyPhone: settings.warrantyPhone,
    facebook: settings.facebook,
    instagram: settings.instagram,
    youtube: settings.youtube,
  };
  for (const [key, value] of Object.entries(siteRows)) {
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  /* ---- Email / SMTP (created only when missing; never overwrites admin edits) */
  const smtpPort = process.env.SMTP_PORT || "1026";
  const smtpDefaults: Record<string, string> = {
    smtpProvider: "custom",
    smtpHost: process.env.SMTP_HOST || "127.0.0.1",
    smtpPort,
    smtpSecure: smtpPort === "465" ? "true" : "false",
    smtpUser: process.env.SMTP_USER || "dev",
    fromName: settings.siteName,
    fromEmail: "no-reply@example.com",
    notifyTo: process.env.MAIL_TO || "leads@example.com",
    // smtpPassEnc is never seeded. Set a real password only in Admin → Settings.
  };
  for (const [key, value] of Object.entries(smtpDefaults)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`✓ settings: ${Object.keys(siteRows).length} site (synced) + ${Object.keys(smtpDefaults).length} SMTP (kept if present)`);

  /* ---- Appearance (created only when missing; Admin → Settings → Appearance) */
  const appearanceDefaults: Record<string, string> = { siteTheme: settings.theme, themeSwitcher: settings.themeSwitcher ? "1" : "0" };
  for (const [key, value] of Object.entries(appearanceDefaults)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`✓ appearance: default theme "${settings.theme}", theme button ${settings.themeSwitcher ? "on" : "off"} (kept if present)`);

  /* ---- Service schedule (created once; admin-managed afterwards) ---------- */
  // Typical US service department: Mon–Fri 7:00 AM–6:00 PM, Sat 8:00 AM–4:00 PM, Sunday closed.
  for (let weekday = 0; weekday < 7; weekday++) {
    const sat = weekday === 6;
    await db.scheduleDay.upsert({
      where: { weekday },
      update: {},
      create: {
        weekday,
        isOpen: weekday !== 0,
        startTime: sat ? "08:00" : "07:00",
        endTime: sat ? "16:00" : "18:00",
        breakStart: null,
        breakEnd: null,
      },
    });
  }
  const bookingDefaults: Record<string, string> = {
    bookingSlotMinutes: "60",
    bookingSlotGapMinutes: "0",
    bookingCapacity: "3",
    bookingWindowDays: "30",
    bookingMinNoticeHours: "2",
  };
  for (const [key, value] of Object.entries(bookingDefaults)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log("✓ service schedule: Mon–Fri 7–6, Sat 8–4, Sun closed (kept if present)");
}

main()
  .then(() => console.log(`Seed complete${RESET ? " (after reset)" : ""}.`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
