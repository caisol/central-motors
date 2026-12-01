import "server-only";
import { settingsRepo } from "../repositories/settings.repo";
import { encryptSecret, decryptSecret } from "../crypto";

export type EmailConfig = {
  provider: string; // custom | gmail
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string; // decrypted (empty if never set)
  fromName: string;
  fromEmail: string;
  notifyTo: string;
};

const SMTP_KEYS = [
  "smtpProvider",
  "smtpHost",
  "smtpPort",
  "smtpSecure",
  "smtpUser",
  "smtpPassEnc",
  "fromName",
  "fromEmail",
  "notifyTo",
];

/** All settings as a flat map (site + email). Secrets excluded by the caller. */
export async function getSettings(): Promise<Record<string, string>> {
  return settingsRepo.all();
}

/** Updates arbitrary site settings (non-secret). */
export async function updateSettings(map: Record<string, string>): Promise<void> {
  await settingsRepo.setMany(map);
}

/** True for the local Mailpit catcher (or any SMTP server on this machine). */
export function isLocalMailHost(host: string): boolean {
  return ["127.0.0.1", "localhost", "::1"].includes(host.trim().toLowerCase());
}

/** Enough config to send: a host, plus credentials unless it is the local catcher (no auth). */
export function isEmailConfigured(cfg: EmailConfig): boolean {
  if (!cfg.host) return false;
  return isLocalMailHost(cfg.host) || Boolean(cfg.user && cfg.pass);
}

/** Email/SMTP config with the password decrypted. Falls back to env, then to the
 *  local Mailpit catcher (127.0.0.1:1026, no TLS, no auth), so a fresh install
 *  can never send real email. */
export async function getEmailConfig(): Promise<EmailConfig> {
  const s = await settingsRepo.all();
  let pass = "";
  if (s.smtpPassEnc) {
    try {
      pass = decryptSecret(s.smtpPassEnc);
    } catch {
      pass = "";
    }
  } else if (process.env.SMTP_PASS) {
    pass = process.env.SMTP_PASS; // legacy env fallback so mail keeps working pre-config
  }
  return {
    provider: s.smtpProvider || "custom",
    host: s.smtpHost || process.env.SMTP_HOST || "127.0.0.1",
    port: Number(s.smtpPort || process.env.SMTP_PORT || 1026),
    secure: (s.smtpSecure ?? process.env.SMTP_SECURE ?? "false") === "true",
    user: s.smtpUser || process.env.SMTP_USER || "",
    pass,
    fromName: s.fromName || "[Dealership Name]",
    fromEmail: s.fromEmail || process.env.MAIL_FROM || s.smtpUser || process.env.SMTP_USER || "no-reply@example.com",
    notifyTo: s.notifyTo || process.env.MAIL_TO || s.smtpUser || "info@example.com",
  };
}

/** Saves email config; encrypts the password only when a new one is provided. */
export async function updateEmailConfig(input: Partial<EmailConfig> & { pass?: string }): Promise<void> {
  const map: Record<string, string> = {};
  if (input.provider !== undefined) map.smtpProvider = input.provider;
  if (input.host !== undefined) map.smtpHost = input.host;
  if (input.port !== undefined) map.smtpPort = String(input.port);
  if (input.secure !== undefined) map.smtpSecure = String(input.secure);
  if (input.user !== undefined) map.smtpUser = input.user;
  if (input.fromName !== undefined) map.fromName = input.fromName;
  if (input.fromEmail !== undefined) map.fromEmail = input.fromEmail;
  if (input.notifyTo !== undefined) map.notifyTo = input.notifyTo;
  // Only (re)write the secret when a non-empty password is supplied.
  if (input.pass) map.smtpPassEnc = encryptSecret(input.pass);
  await settingsRepo.setMany(map);
}

export { SMTP_KEYS };
