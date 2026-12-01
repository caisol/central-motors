import type { TeamMember } from "./types";

// PLACEHOLDER staff: real US dealership job titles, no real people.
// Phones use the fictional 555-0100..0199 block.
const NAME = "[Team Member Name]";

export const team: TeamMember[] = [
  { name: NAME, title: "General Manager", group: "Top Management", phone: "" },
  { name: NAME, title: "General Sales Manager", group: "General Managers", phone: "(212) 555-0111" },
  { name: NAME, title: "Service Director", group: "General Managers", phone: "(212) 555-0121" },
  { name: NAME, title: "Finance Manager", group: "Managers", phone: "(212) 555-0160" },
  { name: NAME, title: "Pre-Owned Sales Manager", group: "Managers", phone: "(212) 555-0112" },
  { name: NAME, title: "Service Manager", group: "Managers", phone: "(212) 555-0122" },
  { name: NAME, title: "Parts Manager", group: "Managers", phone: "(212) 555-0131" },
  { name: NAME, title: "Collision Center Manager", group: "Managers", phone: "(212) 555-0141" },
  { name: NAME, title: "Customer Experience Manager", group: "Managers", phone: "(212) 555-0170" },
];
