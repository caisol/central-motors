# Multi-Brand Luxury Dealer — Demo Template

A demo website and back office for a US multi-brand luxury dealership
(BMW, Mercedes-Benz, Audi, Lexus). Every name, address, phone number, email and
person in it is an obvious **placeholder** (see [Placeholder policy](#placeholder-policy)),
so it can be shown to anyone without implying a real business.

What you get:

- **Public site**: vehicle lineup by brand, model pages with trims, colors and pricing in USD,
  news, careers, team, contact and sales inquiry forms.
- **Service booking**: slot-based appointment wizard, online cancel and reschedule by
  reference code (`BK-XXXXXX`), and email notifications with a calendar invite.
- **Admin panel** (`/admin`): vehicles, categories, news, careers, team, inquiries,
  appointments (list, calendar, opening hours, holidays), users and roles, site and email settings.

Everything runs locally. **No real email is ever sent**: mail goes to a local Mailpit inbox.

## Stack

- **Next.js 14** (App Router), **TypeScript** (strict), **Tailwind CSS**
- **PostgreSQL 16** via **Prisma**
- **Nodemailer** over SMTP (locally: **Mailpit**, a catcher that never delivers)
- **Cloudinary** for admin image uploads (optional locally)
- **Playwright** end-to-end tests in `e2e/`

## Local setup

Requires Node 18.18+ and Docker.

```bash
npm install
cp .env.example .env          # then set AUTH_SECRET, ENCRYPTION_KEY and ADMIN_PASSWORD in it
cp .env .env.local            # Prisma CLI and the seed read .env; Next.js also reads .env.local
docker compose up -d          # Postgres on 127.0.0.1:5433 + Mailpit (SMTP 127.0.0.1:1026)
npx prisma migrate deploy     # create the tables
npm run db:seed               # demo vehicles, content, settings and the first admin user
npm run dev                   # http://localhost:3000  (admin: http://localhost:3000/admin)
```

Generate the two secrets with `openssl rand -hex 32`.
Sign in to `/admin` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your env file.

To start over with fresh demo data at any time:

```bash
npm run db:reset-seed         # wipes the demo content and seeds it again
```

`docker compose down` stops the services; `docker compose down -v` also deletes the database.

## Email (Mailpit, local only)

- The app sends through SMTP `127.0.0.1:1026` (no TLS, no login). This is also the built-in
  fallback when nothing is configured, so a fresh install cannot reach a real mail server.
- Open the inbox at **http://127.0.0.1:8026** to read every message the app "sent":
  form notifications, booking confirmations (with `.ics` invite), password resets.
- `node --experimental-strip-types scripts/preview-email.mjs <dir>` renders the lead
  email templates to HTML files without sending anything.
- `scripts/test-email.mjs` sends sample emails, and refuses to run unless `SMTP_HOST`
  is `127.0.0.1` or `localhost`.
- All addresses in the template use `example.com`, which is reserved and never delivers.

## Time zone

Booking slots, "today" in the admin and calendar invites use `DEALER_TIME_ZONE`
(default `America/New_York`), daylight saving included. See `src/lib/timezone.ts`.
Default service hours are Monday to Saturday, 7:00 AM to 6:00 PM, closed Sunday;
change them in **Admin → Appointments → Schedule**.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the dev server |
| `npm run build` | `prisma generate` + production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Seed demo data and the first admin user |
| `npm run db:reset-seed` | Wipe and re-seed the demo data |
| `npm run db:studio` | Open Prisma Studio to browse the database |
| `npx playwright test` | End-to-end tests (needs the dev server running) |

## Structure

```
prisma/          schema.prisma, migrations/, seed.ts
src/app/         routes: (site)/ public pages, admin/ back office, api/ route handlers
src/components/  site/ and admin/ UI
src/data/        typed defaults and placeholders (settings.ts, products, team…)
src/lib/         helpers: db, email, appointmentEmail, timezone, cloudinary, utils
src/server/      services, repositories, validators, auth and RBAC
public/          brand placeholders (public/brand), images, brochures
e2e/             Playwright specs
scripts/         email preview and local email test
```

## Placeholder policy

This is a template. Keep it free of anything real:

| Item | Placeholder |
|------|-------------|
| Dealership | `[Dealership Name]` |
| Address | `123 Placeholder Ave, [City], [ST] 00000` |
| Phones | `(212) 555-0100` main, `-0110` sales, `-0120` service, `-0130` parts, `-0140` collision center (the 555-0100 to 0199 block is reserved for fiction) |
| Emails | `info@`, `sales@`, `service@`, `parts@`, `admin@`, `no-reply@example.com` |
| People | `[Team Member Name]` |
| Logos | `public/brand/logo.svg`, `logo-white.svg`, `mark.svg` ("Your Logo") |

Prices are in USD, dates use US format, and distances are in miles.
Manufacturer names (BMW, Mercedes-Benz, Audi, Lexus) identify the vehicles only;
the template is not affiliated with or endorsed by any manufacturer.

To turn the template into a real site, replace the placeholders in **Admin → Settings**
(or `src/data/settings.ts` before seeding) and swap the files in `public/brand/`.

## Image credits

Vehicle and page photos are credited in the `ATTRIBUTION.md` file inside each
folder under `public/images/`. Keep those files with the images, and check each
license before using an image outside this demo.

## Environment variables

See `.env.example`. The important ones:

| Var | Used for |
|-----|----------|
| `DATABASE_URL`, `DIRECT_URL` | Postgres (local: `127.0.0.1:5433`, db `central_motors`, user `central`) |
| `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM`, `MAIL_TO` | Email (local: Mailpit `127.0.0.1:1026`) |
| `DEALER_TIME_ZONE` | Booking time zone (IANA name) |
| `AUTH_SECRET`, `ENCRYPTION_KEY` | Admin session signing, SMTP password encryption |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First super-admin created by the seed |
| `CLOUDINARY_URL` | Optional: admin image uploads |
| `NEXT_PUBLIC_SITE_URL` | Links in emails and SEO metadata |

`.env` and `.env.local` are git-ignored. Never commit real secrets.
