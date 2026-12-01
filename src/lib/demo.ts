/**
 * Read-only demo account for prospects. It signs in with the VIEWER role:
 * every admin page opens, but every save / delete / upload is refused on the
 * server (see requireSession in src/server/auth.ts and src/server/rbac.ts).
 *
 * The credentials are shown on the login page on purpose, so they are not a
 * secret. Turn the demo box off with DEMO_LOGIN=0. Never turn it on for a real
 * dealer's live site: a viewer can read leads and bookings.
 */
export const DEMO = {
  enabled: process.env.DEMO_LOGIN !== "0",
  email: (process.env.DEMO_EMAIL || "demo@example.com").toLowerCase(),
  password: process.env.DEMO_PASSWORD || "demo-preview",
  /** Who to contact for a full, editable demo (placeholder). */
  contact: process.env.DEMO_CONTACT_EMAIL || "sales@example.com",
};

export const READ_ONLY_MESSAGE =
  "This is a read-only demo account, so your change was not saved. Contact us for a full demo with editing turned on.";
