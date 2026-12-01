import type { Role } from "@prisma/client";

/* Capability-based RBAC. UI hides what a role can't do; every server action also
 * calls `can()` (or requireRole), UI hiding is never the security boundary. */

export type Capability =
  | "content.view" // see admin + lists
  | "content.edit" // create/update products, news, categories, team
  | "inquiry.manage" // change status, reply
  | "content.delete" // hard delete content
  | "settings.manage" // site + email settings
  | "users.manage" // create/edit users & roles
  | "pii.export"; // export inquiries / view customer contact details

const MATRIX: Record<Role, Capability[]> = {
  SUPER_ADMIN: [
    "content.view",
    "content.edit",
    "inquiry.manage",
    "content.delete",
    "settings.manage",
    "users.manage",
    "pii.export",
  ],
  ADMIN: ["content.view", "content.edit", "inquiry.manage", "content.delete", "settings.manage", "pii.export"],
  EDITOR: ["content.view", "content.edit", "inquiry.manage"],
  // Read-only demo. Pages still open for it (see requireSession); every write is refused.
  VIEWER: ["content.view"],
};

export function can(role: Role, cap: Capability): boolean {
  return MATRIX[role]?.includes(cap) ?? false;
}

/** Roles allowed for a capability, handy for `requireRole(...rolesFor("x"))`. */
export function rolesFor(cap: Capability): Role[] {
  return (Object.keys(MATRIX) as Role[]).filter((r) => can(r, cap));
}

/**
 * What the admin UI SHOWS. Same as `can()`, except the read-only demo (VIEWER) sees the
 * edit, delete and settings screens so visitors can preview them. The server still refuses
 * every write from VIEWER (requireSession), so this never grants a real change.
 * Users and customer-data export stay hidden from the demo.
 */
const PREVIEW_HIDDEN: Capability[] = ["users.manage", "pii.export"];
export function canPreview(role: Role, cap: Capability): boolean {
  if (role === "VIEWER") return !PREVIEW_HIDDEN.includes(cap);
  return can(role, cap);
}
