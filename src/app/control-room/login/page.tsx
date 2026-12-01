import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { loginAction } from "@/lib/auth-actions";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginSubmit } from "@/components/admin/login-submit";
import { BrandMark } from "@/components/brand/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrator sign in",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  invalid: "Those credentials were not recognised. Check the email and password.",
  missing: "Enter both your email and password.",
  rate: "Too many attempts. Please wait five minutes before trying again.",
  server: "The server could not complete the sign-in. Please try again.",
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/control-room");
  const { error } = await searchParams;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface/40 p-10 lg:flex">
        <div className="glow-orb -left-16 top-10 h-72 w-72 opacity-60" />
        <Link href="/" className="relative flex items-center gap-3">
          <BrandMark className="h-10 w-10" />
          <span>
            <span className="block font-display text-sm">DanielsMrP Tech-Knowledge</span>
            <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">Administration</span>
          </span>
        </Link>
        <div className="relative max-w-md">
          <p className="eyebrow">Secure area</p>
          <h1 className="display-sm mt-4 text-balance">Everything your business needs, behind one door.</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Manage the catalogue, orders, service requests, project portfolio and every line of website copy · without touching code.
          </p>
          <ul className="mt-6 space-y-2.5 text-xs text-muted">
            {["Server-side session control", "Role-verified dashboards", "Validated stock and payment status", "Documented audit history"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-[11px] text-muted">Authorised personnel only. Sessions expire after 12 hours.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[11px] text-muted hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
          <div className="card mt-6 p-6">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface-2 text-accent">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl">Administrator sign in</h2>
            <p className="mt-1.5 text-xs text-muted">This page is not linked publicly. Credentials are configured by the owner.</p>
            {error ? (
              <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2.5 text-[11px] text-danger">
                {ERRORS[error] ?? "Sign-in failed. Please try again."}
              </p>
            ) : null}
            <form action={loginAction} className="mt-5 grid gap-4">
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required autoComplete="username" className="input" placeholder="admin@danielsmrp.com" />
              </div>
              <div>
                <label className="label" htmlFor="password">Password</label>
                <input id="password" name="password" type="password" required autoComplete="current-password" className="input" placeholder="••••••••••" />
              </div>
              <LoginSubmit />
            </form>
            <p className="mt-4 text-[10px] leading-relaxed text-muted">
              Initial credentials are documented in the project README. Change the password immediately after first sign-in, under
              Settings → Security.
            </p>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-muted">
            <Loader2 className="hidden" /> Protected by rate limiting and server-side session verification.
          </p>
        </div>
      </div>
    </div>
  );
}
