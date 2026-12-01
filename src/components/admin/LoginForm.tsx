"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Spinner } from "@/components/admin/ui";

type DemoLogin = { email: string; password: string; contact: string };

export default function LoginForm({ demo }: { demo?: DemoLogin }) {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("from") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    return signIn(email, password);
  }

  /** One click: fill in the read-only demo account and sign in. */
  function signInDemo() {
    if (!demo) return;
    setEmail(demo.email);
    setPassword(demo.password);
    return signIn(demo.email, demo.password);
  }

  async function signIn(em: string, pw: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: em, password: pw, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.replace(from);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    {demo && (
      <div className="mb-6 rounded-2xl border border-brand-accent/30 bg-brand-accent/[.06] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[13.5px] font-extrabold text-brand-dark">Preview the admin panel</div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              Use the demo account to look around. It is <strong>read-only</strong>: you can open every page, but saving,
              deleting and uploading are switched off, so the demo stays the same for every visitor.
            </p>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[12.5px] text-ink">
          <dt className="text-ink-muted">Email</dt>
          <dd className="select-all">{demo.email}</dd>
          <dt className="text-ink-muted">Password</dt>
          <dd className="select-all">{demo.password}</dd>
        </dl>
        <button
          type="button"
          onClick={signInDemo}
          disabled={loading}
          className="mt-3.5 w-full rounded-[10px] border border-brand-dark/15 bg-white px-4 py-2.5 text-[13.5px] font-bold text-brand-dark transition hover:border-brand-dark/40 disabled:opacity-60"
        >
          Sign in as demo (read-only)
        </button>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
          Want a full demo with editing turned on? Contact us at{" "}
          <a href={`mailto:${demo.contact}`} className="font-semibold text-brand-blue underline-offset-2 hover:underline">{demo.contact}</a>.
        </p>
      </div>
    )}
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <div className="rounded-[10px] border border-brand-primary/20 bg-brand-primary/5 px-4 py-3 text-sm font-medium text-brand-primary">
          {error}
        </div>
      )}

      <div>
        <label className="flabel" htmlFor="email">Email</label>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="field pl-11"
          />
        </div>
      </div>

      <div>
        <label className="flabel" htmlFor="password">Password</label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
          <input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            className="field px-11"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink-soft"
          >
            <EyeIcon className="h-5 w-5" open={show} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 whitespace-nowrap text-[13px] text-ink-soft sm:text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-line text-brand-primary focus:ring-brand-primary"
          />
          Remember me
        </label>
        <a href="/admin/forgot-password" className="text-sm font-semibold text-brand-blue hover:text-brand-dark">
          Forgot password?
        </a>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-brand-primary py-3.5 text-sm font-bold text-white shadow-cta transition hover:bg-brand-primary-dk disabled:opacity-60"
      >
        {loading && <Spinner />}
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
    </>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
function EyeIcon({ className, open }: { className?: string; open: boolean }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="m4 4 16 16" />}
    </svg>
  );
}
