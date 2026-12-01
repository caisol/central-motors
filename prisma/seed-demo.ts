/**
 * Demo activity for the admin: leads (Submission rows) and service bookings (Appointment rows).
 * Dates are relative to the moment you run it, so "today" and "this week" always have data.
 * Safe to run again: it deletes only the rows it created before (marked demo) and inserts fresh ones.
 *
 *   npm run db:seed-demo
 */
import { PrismaClient } from "@prisma/client";
import { seedDemoLeads } from "./demo/leads";
import { seedDemoBookings } from "./demo/bookings";

const db = new PrismaClient();

async function main() {
  const leads = await seedDemoLeads(db);
  console.log(`✓ demo leads: ${leads}`);
  const bookings = await seedDemoBookings(db);
  console.log(`✓ demo bookings: ${bookings}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
