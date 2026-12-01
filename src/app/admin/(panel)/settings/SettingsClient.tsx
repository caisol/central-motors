"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Button } from "@/components/admin/ui";
import { saveSiteSettings, saveEmailSettings, sendTestEmail, changePassword, saveAppearance } from "./actions";
import { THEMES, DEFAULT_THEME, isTheme, type ThemeId } from "@/lib/themes";

type EmailCfg = {
  smtpProvider: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  fromName: string;
  fromEmail: string;
  notifyTo: string;
};

/** Provider presets. "custom" keeps whatever host/port is typed; the local default is
 *  the Mailpit catcher (127.0.0.1:1026, no TLS, no login) so nothing real is ever sent. */
const PRESETS: Record<string, { host: string; port: number; secure: boolean }> = {
  gmail: { host: "smtp.gmail.com", port: 465, secure: true },
};

/** Security mode shown in the select, derived from secure + port. */
const securityOf = (secure: boolean, port: number) => (secure ? "ssl" : port === 587 ? "starttls" : "none");

function Card({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
      <h2 className="font-display text-lg font-bold text-brand-dark">{title}</h2>
      {desc && <p className="mb-4 mt-0.5 text-sm text-ink-muted">{desc}</p>}
      <div className={desc ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

function Field({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="flabel">{label}</label>
      <input className="field" {...rest} />
    </div>
  );
}

function Note({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return (
    <p className={`text-sm font-medium ${msg.ok ? "text-green-600" : "text-brand-primary"}`}>{msg.text}</p>
  );
}

export default function SettingsClient({
  site,
  email,
  hasPassword,
  canManage,
}: {
  site: Record<string, string>;
  email: EmailCfg;
  hasPassword: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  // Site
  const [s, setS] = useState(site);
  const [siteMsg, setSiteMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setS((p) => ({ ...p, [k]: e.target.value }));

  // Appearance
  const [theme, setTheme] = useState<ThemeId>(isTheme(site.siteTheme) ? site.siteTheme : DEFAULT_THEME);
  const [switcher, setSwitcher] = useState(site.themeSwitcher !== "0");
  const [lookMsg, setLookMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Email
  // Older rows may carry a provider that is no longer offered; show them as Custom.
  const [e, setE] = useState<EmailCfg>({ ...email, smtpProvider: email.smtpProvider === "gmail" ? "gmail" : "custom" });
  const [smtpPass, setSmtpPass] = useState("");
  const [emailMsg, setEmailMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const setEmail = (k: keyof EmailCfg, v: string | number | boolean) => setE((p) => ({ ...p, [k]: v }));
  function onProvider(provider: string) {
    setEmail("smtpProvider", provider);
    const preset = PRESETS[provider];
    if (preset) {
      setEmail("smtpHost", preset.host);
      setEmail("smtpPort", preset.port);
      setEmail("smtpSecure", preset.secure);
    }
  }

  // Password
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function saveLook(e2: React.FormEvent) {
    e2.preventDefault();
    setLookMsg(null);
    start(async () => {
      const res = await saveAppearance({ siteTheme: theme, themeSwitcher: switcher ? "1" : "0" });
      setLookMsg(res.ok ? { ok: true, text: "Saved. Visitors without their own choice now see this theme." } : { ok: false, text: res.error });
      if (res.ok) router.refresh();
    });
  }

  function saveSite(e2: React.FormEvent) {
    e2.preventDefault();
    setSiteMsg(null);
    start(async () => {
      const res = await saveSiteSettings(s);
      setSiteMsg(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: res.error });
      if (res.ok) router.refresh();
    });
  }

  function emailPayload() {
    return { ...e, smtpPass };
  }
  function saveEmail(e2: React.FormEvent) {
    e2.preventDefault();
    setEmailMsg(null);
    start(async () => {
      const res = await saveEmailSettings(emailPayload());
      setEmailMsg(res.ok ? { ok: true, text: "Email settings saved." } : { ok: false, text: res.error });
      if (res.ok) {
        setSmtpPass("");
        router.refresh();
      }
    });
  }
  function testEmail() {
    setEmailMsg(null);
    start(async () => {
      const res = await sendTestEmail(emailPayload());
      setEmailMsg(res.ok ? { ok: true, text: "Test email sent, check the inbox." } : { ok: false, text: res.error });
    });
  }

  function savePw(e2: React.FormEvent) {
    e2.preventDefault();
    setPwMsg(null);
    start(async () => {
      const res = await changePassword(pw);
      setPwMsg(res.ok ? { ok: true, text: "Password changed." } : { ok: false, text: res.error });
      if (res.ok) setPw({ current: "", next: "", confirm: "" });
    });
  }

  const ro = !canManage;

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage site-wide configuration" />

      <div className="max-w-3xl space-y-6">
        {/* Appearance */}
        <form onSubmit={saveLook}>
          <Card
            title="Appearance"
            desc="The default colour theme of the public site. Visitors can still pick their own with the Theme button, or with a link such as /?theme=modern."
          >
            <div role="radiogroup" aria-label="Default theme" className="grid gap-3 sm:grid-cols-3">
              {THEMES.map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={ro}
                    onClick={() => setTheme(t.id)}
                    className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed ${
                      active ? "border-brand-dark ring-2 ring-brand-dark/15" : "border-line hover:border-brand-blue"
                    }`}
                  >
                    <span aria-hidden className="flex gap-1.5">
                      {t.swatch.map((c) => (
                        <span key={c} className="h-7 w-7 rounded-full border border-black/10" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="mt-3 block font-bold text-ink">
                      {t.label}
                      {t.id === DEFAULT_THEME && <span className="ml-1.5 text-xs font-semibold text-ink-muted">(original)</span>}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted">{t.description}</span>
                    <a
                      href={`/?theme=${t.id}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(ev) => ev.stopPropagation()}
                      className="mt-2 inline-block text-[13px] font-semibold text-brand-blue underline-offset-2 hover:underline"
                    >
                      Preview ↗
                    </a>
                  </button>
                );
              })}
            </div>
            <label className="mt-5 flex items-center gap-3 text-sm font-medium text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand-primary"
                checked={switcher}
                disabled={ro}
                onChange={(ev) => setSwitcher(ev.target.checked)}
              />
              Show the &ldquo;Theme&rdquo; button on the public site
            </label>
            {canManage && (
              <div className="mt-5 flex items-center gap-4">
                <Button type="submit" loading={pending}>Save appearance</Button>
                <Note msg={lookMsg} />
              </div>
            )}
          </Card>
        </form>

        {/* Dealership & contact */}
        <form onSubmit={saveSite}>
          <Card title="Dealership & contact" desc="Shown in the site header, footer and contact page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Site name" value={s.siteName ?? ""} onChange={set("siteName")} disabled={ro} />
              <Field label="Tagline" value={s.tagline ?? ""} onChange={set("tagline")} disabled={ro} />
              <div className="sm:col-span-2"><Field label="Address" value={s.address ?? ""} onChange={set("address")} disabled={ro} /></div>
              <Field label="Main phone" placeholder="(212) 555-0100" value={s.phone ?? ""} onChange={set("phone")} disabled={ro} />
              <Field label="Sales phone" placeholder="(212) 555-0110" value={s.uan ?? ""} onChange={set("uan")} disabled={ro} />
              <Field label="Service phone" placeholder="(212) 555-0120" value={s.servicePhone ?? ""} onChange={set("servicePhone")} disabled={ro} />
              <Field label="Parts phone" placeholder="(212) 555-0130" value={s.tel ?? ""} onChange={set("tel")} disabled={ro} />
              <Field label="Collision center phone" placeholder="(212) 555-0140" value={s.warrantyPhone ?? ""} onChange={set("warrantyPhone")} disabled={ro} />
              <Field label="Fax" placeholder="(212) 555-0150" value={s.fax ?? ""} onChange={set("fax")} disabled={ro} />
              <Field label="Email" type="email" placeholder="info@example.com" value={s.email ?? ""} onChange={set("email")} disabled={ro} />
              <Field label="Sales email" type="email" placeholder="sales@example.com" value={s.email2 ?? ""} onChange={set("email2")} disabled={ro} />
              <Field label="Facebook" value={s.facebook ?? ""} onChange={set("facebook")} disabled={ro} />
              <Field label="Instagram" value={s.instagram ?? ""} onChange={set("instagram")} disabled={ro} />
              <Field label="YouTube" value={s.youtube ?? ""} onChange={set("youtube")} disabled={ro} />
            </div>
            {canManage && (
              <div className="mt-5 flex items-center gap-4">
                <Button type="submit" loading={pending}>Save changes</Button>
                <Note msg={siteMsg} />
              </div>
            )}
          </Card>
        </form>

        {/* Email / SMTP */}
        <form onSubmit={saveEmail}>
          <Card title="Email / SMTP" desc="Where form notifications come from and go to. Locally this is the Mailpit catcher (127.0.0.1:1026, inbox at http://127.0.0.1:8026), so no real email is sent.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="flabel">Provider</label>
                <select className="field" value={e.smtpProvider} onChange={(ev) => onProvider(ev.target.value)} disabled={ro}>
                  <option value="custom">Custom / local Mailpit</option>
                  <option value="gmail">Gmail</option>
                </select>
              </div>
              <div>
                <label className="flabel">Security</label>
                <select
                  className="field"
                  value={securityOf(e.smtpSecure, e.smtpPort)}
                  onChange={(ev) => {
                    const mode = ev.target.value;
                    setEmail("smtpSecure", mode === "ssl");
                    setEmail("smtpPort", mode === "ssl" ? 465 : mode === "starttls" ? 587 : 1026);
                  }}
                  disabled={ro}
                >
                  <option value="ssl">SSL (port 465)</option>
                  <option value="starttls">STARTTLS (port 587)</option>
                  <option value="none">None, local catcher only (port 1026)</option>
                </select>
              </div>
              <Field label="SMTP host" placeholder="127.0.0.1" value={e.smtpHost} onChange={(ev) => setEmail("smtpHost", ev.target.value)} disabled={ro} />
              <Field label="SMTP port" type="number" value={e.smtpPort} onChange={(ev) => setEmail("smtpPort", Number(ev.target.value))} disabled={ro} />
              <Field label="SMTP username (mailbox)" placeholder="Not needed for Mailpit" value={e.smtpUser} onChange={(ev) => setEmail("smtpUser", ev.target.value)} disabled={ro} />
              <Field label={hasPassword ? "SMTP password (leave blank to keep)" : "SMTP password"} type="password" placeholder={hasPassword ? "••••••••" : "App password for Gmail"} value={smtpPass} onChange={(ev) => setSmtpPass(ev.target.value)} disabled={ro} autoComplete="new-password" />
              <Field label="From name" placeholder="[Dealership Name]" value={e.fromName} onChange={(ev) => setEmail("fromName", ev.target.value)} disabled={ro} />
              <Field label="From email" type="email" placeholder="no-reply@example.com" value={e.fromEmail} onChange={(ev) => setEmail("fromEmail", ev.target.value)} disabled={ro} />
              <Field label="Send notifications to" type="email" placeholder="info@example.com" value={e.notifyTo} onChange={(ev) => setEmail("notifyTo", ev.target.value)} disabled={ro} />
            </div>
            {e.smtpProvider === "gmail" && (
              <p className="mt-3 text-xs text-ink-muted">Gmail requires a 16-character <strong>App Password</strong> (Google Account → Security → 2-Step Verification → App passwords), not your normal password.</p>
            )}
            {canManage && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button type="submit" loading={pending}>Save email settings</Button>
                <Button type="button" variant="secondary" onClick={testEmail} loading={pending}>Send test email</Button>
                <Note msg={emailMsg} />
              </div>
            )}
          </Card>
        </form>

        {/* Change password */}
        <form onSubmit={savePw}>
          <Card title="Change password" desc="Update your own account password.">
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="flabel">Current</label><input type="password" className="field" value={pw.current} onChange={(ev) => setPw((p) => ({ ...p, current: ev.target.value }))} autoComplete="current-password" /></div>
              <div><label className="flabel">New</label><input type="password" className="field" value={pw.next} onChange={(ev) => setPw((p) => ({ ...p, next: ev.target.value }))} autoComplete="new-password" /></div>
              <div><label className="flabel">Confirm</label><input type="password" className="field" value={pw.confirm} onChange={(ev) => setPw((p) => ({ ...p, confirm: ev.target.value }))} autoComplete="new-password" /></div>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <Button type="submit" loading={pending}>Update password</Button>
              <Note msg={pwMsg} />
            </div>
          </Card>
        </form>
      </div>
    </>
  );
}
