/**
 * Renders the REAL lead-email template to HTML files so you can open them in a
 * browser and check light/dark mode and mobile width. Sends nothing.
 *
 *   node --experimental-strip-types scripts/preview-email.mjs [outDir]
 *
 * Writes <outDir>/contact.html, inquiry.html and appointment.html
 * (default outDir: ./preview, which you can delete afterwards).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { renderLeadEmail } from "../src/lib/email.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.argv[2] ? resolve(process.argv[2]) : join(root, "preview");
mkdirSync(outDir, { recursive: true });

// Fictional sample data only: example.com addresses, 555-01xx phone numbers.
const SAMPLES = {
  contact: { firstName: "Jordan", lastName: "Sample", email: "jordan.sample@example.com", phone: "(212) 555-0191", method: "Phone", intent: "Buy a vehicle", message: "Hi, I'm interested in the BMW X3. Is one available for a test drive this week?\n\nDo you also offer leasing?" },
  inquiry: { product: "BMW X5", name: "Taylor Placeholder", phone: "(212) 555-0192", email: "taylor.placeholder@example.com", address: "123 Placeholder Ave, [City], [ST] 00000", message: "Please share availability and pricing for the X5 xDrive40i." },
  appointment: { name: "Casey Example", phone: "(212) 555-0193", email: "casey.example@example.com", model: "2019 BMW X3", registration: "ABC-1234", date: "2026-07-02", serviceType: "Scheduled maintenance", notes: "Oil service due and the tire pressure light is on. Please check during the visit." },
};

for (const [kind, data] of Object.entries(SAMPLES)) {
  const { subject, html } = renderLeadEmail({ kind, data });
  writeFileSync(join(outDir, `${kind}.html`), html);
  console.log(`✓ ${kind}.html  —  subject: ${subject}`);
}
console.log(`\nOpen the files in ${outDir} to check the rendering.`);
