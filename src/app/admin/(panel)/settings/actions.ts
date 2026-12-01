"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_CACHE_TAG } from "@/data/db";
import bcrypt from "bcryptjs";
import { requireRole, requireSession, isReadOnly, readOnlyResult } from "@/server/auth";
import { rolesFor } from "@/server/rbac";
import { writeAudit } from "@/server/audit";
import { updateSettings, updateEmailConfig, getEmailConfig, isLocalMailHost } from "@/server/services/settingsService";
import { sendMail, verifyConfig } from "@/server/services/mailer";
import { userRepo } from "@/server/repositories/user.repo";
import { hashPassword } from "@/server/services/authService";
import { emailSettingsSchema, passwordChangeSchema } from "@/server/validators/settings";
import type { ActionResult } from "@/lib/action-result";
import { isTheme } from "@/lib/themes";

const SITE_KEYS = [
  "siteName", "tagline", "address", "phone", "uan", "tel", "telType", "fax",
  "email", "email2", "servicePhone", "warrantyPhone", "facebook", "instagram", "youtube",
];

export async function saveSiteSettings(input: Record<string, string>): Promise<ActionResult> {
  const session = await requireRole(...rolesFor("settings.manage"));
  if (isReadOnly(session)) return readOnlyResult();
  const map: Record<string, string> = {};
  for (const k of SITE_KEYS) if (typeof input[k] === "string") map[k] = input[k];
  map.telType = "phone"; // US numbers are stored ready to display; the type selector is retired
  await updateSettings(map);
  await writeAudit({ userId: session.sub, action: "settings.update", meta: { keys: Object.keys(map) } });
  revalidateTag(PUBLIC_CACHE_TAG); // header/footer read settings from the public cache
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { ok: true };
}

/** Default theme + whether visitors see the Theme button. */
export async function saveAppearance(input: { siteTheme: string; themeSwitcher: string }): Promise<ActionResult> {
  const session = await requireRole(...rolesFor("settings.manage"));
  if (isReadOnly(session)) return readOnlyResult();
  if (!isTheme(input.siteTheme)) return { ok: false, error: "Pick one of the listed themes.", field: "siteTheme" };
  const map = { siteTheme: input.siteTheme, themeSwitcher: input.themeSwitcher === "0" ? "0" : "1" };
  await updateSettings(map);
  await writeAudit({ userId: session.sub, action: "settings.appearance.update", meta: map });
  revalidateTag(PUBLIC_CACHE_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveEmailSettings(input: unknown): Promise<ActionResult> {
  const session = await requireRole(...rolesFor("settings.manage"));
  if (isReadOnly(session)) return readOnlyResult();
  const parsed = emailSettingsSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue.message, field: issue.path.join(".") };
  }
  const v = parsed.data;
  await updateEmailConfig({
    provider: v.smtpProvider,
    host: v.smtpHost,
    port: v.smtpPort,
    secure: v.smtpSecure,
    user: v.smtpUser,
    fromName: v.fromName,
    fromEmail: v.fromEmail,
    notifyTo: v.notifyTo,
    ...(v.smtpPass ? { pass: v.smtpPass } : {}),
  });
  await writeAudit({ userId: session.sub, action: "settings.email.update" });
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function sendTestEmail(input: unknown): Promise<ActionResult> {
  const session = await requireRole(...rolesFor("settings.manage"));
  if (isReadOnly(session)) return readOnlyResult();
  const parsed = emailSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;
  // Use the typed password if provided, else fall back to the stored one.
  const stored = await getEmailConfig();
  const cfg = {
    provider: v.smtpProvider,
    host: v.smtpHost,
    port: v.smtpPort,
    secure: v.smtpSecure,
    user: v.smtpUser,
    pass: v.smtpPass || stored.pass,
    fromName: v.fromName,
    fromEmail: v.fromEmail,
    notifyTo: v.notifyTo,
  };
  if (!cfg.pass && !isLocalMailHost(cfg.host)) return { ok: false, error: "Enter the SMTP password to send a test." };
  try {
    await verifyConfig(cfg);
    await sendMail(cfg, {
      to: cfg.notifyTo,
      subject: `Test email, ${cfg.fromName || "[Dealership Name]"}`,
      text: "This is a test email confirming your SMTP settings are working.",
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: `SMTP error: ${(e as Error).message}` };
  }
}

export async function changePassword(input: unknown): Promise<ActionResult> {
  const session = await requireSession();
  if (isReadOnly(session)) return readOnlyResult();
  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue.message, field: issue.path.join(".") };
  }
  const user = await userRepo.byId(session.sub);
  if (!user || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) {
    return { ok: false, error: "Current password is incorrect.", field: "current" };
  }
  await userRepo.update(user.id, { passwordHash: await hashPassword(parsed.data.next) });
  await writeAudit({ userId: user.id, action: "auth.password_change" });
  return { ok: true };
}
