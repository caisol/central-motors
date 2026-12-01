/**
 * LOCAL-ONLY SMTP smoke test. Verifies the connection to the Mailpit catcher and
 * (optionally) sends one sample of each lead email using the REAL template, so you
 * can check rendering (dark/light, mobile) in the Mailpit inbox at http://127.0.0.1:8026.
 *
 *   docker compose up -d                                              # starts Mailpit
 *   node --experimental-strip-types scripts/test-email.mjs            # verify + send
 *   node --experimental-strip-types scripts/test-email.mjs verify     # verify only
 *
 * Reads SMTP_* / MAIL_* from .env.local (or .env). SAFETY: it refuses to run unless
 * SMTP_HOST is 127.0.0.1 or localhost, so it can only ever reach the local catcher
 * and can never email a real person.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import nodemailer from "nodemailer";
import { renderLeadEmail } from "../src/lib/email.ts";

// --- minimal .env loader (no extra deps); real environment variables win ---
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const file of [".env.local", ".env"]) {
  let env;
  try {
    env = readFileSync(join(root, file), "utf8");
  } catch {
    continue;
  }
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}

const SMTP_HOST = (process.env.SMTP_HOST || "127.0.0.1").trim();
const port = Number(process.env.SMTP_PORT || 1026);
const LOCAL_HOSTS = ["127.0.0.1", "localhost", "::1"];
if (!LOCAL_HOSTS.includes(SMTP_HOST.toLowerCase())) {
  console.error(`✗ Refusing to run: SMTP_HOST is "${SMTP_HOST}". This script only talks to the local Mailpit catcher (127.0.0.1 / localhost).`);
  process.exit(1);
}

const { SMTP_USER, SMTP_PASS } = process.env;
const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port,
  secure: false, // Mailpit speaks plain SMTP
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS || "" } : undefined,
  connectionTimeout: 10000,
  greetingTimeout: 8000,
});

// Fictional sample data only: example.com addresses, 555-01xx phone numbers.
const SAMPLES = {
  contact: { firstName: "Jordan", lastName: "Sample", email: "jordan.sample@example.com", phone: "(212) 555-0191", method: "Phone", intent: "Buy a vehicle", message: "Hi, I'm interested in the BMW X3. Is one available for a test drive this week?\n\nDo you also offer leasing?" },
  inquiry: { product: "BMW X5", name: "Taylor Placeholder", phone: "(212) 555-0192", email: "taylor.placeholder@example.com", address: "123 Placeholder Ave, [City], [ST] 00000", message: "Please share availability and pricing for the X5 xDrive40i." },
  appointment: { name: "Casey Example", phone: "(212) 555-0193", email: "casey.example@example.com", model: "2019 BMW X3", registration: "ABC-1234", date: "2026-07-02", serviceType: "Scheduled maintenance", notes: "Oil service due and the tire pressure light is on. Please check during the visit." },
};

async function main() {
  process.stdout.write(`→ Verifying ${SMTP_HOST}:${port} … `);
  await transport.verify();
  console.log("OK ✓");
  if (process.argv[2] === "verify") return;

  const to = process.env.MAIL_TO || "info@example.com";
  const mailFrom = process.env.MAIL_FROM || "no-reply@example.com";
  const from = mailFrom.includes("<") ? mailFrom : `[Dealership Name] <${mailFrom}>`;

  for (const [kind, data] of Object.entries(SAMPLES)) {
    const { subject, html, text } = renderLeadEmail({ kind, data });
    process.stdout.write(`→ Sending ${kind} (real template) to ${to} … `);
    const info = await transport.sendMail({ from, to, subject: `[TEST] ${subject}`, html, text, replyTo: data.email });
    console.log(`caught ✓ (${info.messageId})`);
  }
  console.log("\nDone. Open the Mailpit inbox at http://127.0.0.1:8026 to see the messages.");
}

main().catch((e) => { console.error("\n✗ FAILED:", e.message); process.exit(1); });
