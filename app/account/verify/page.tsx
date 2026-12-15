import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountShell } from "@/components/AccountShell";
import { accountConfig } from "@/lib/accounts/config";
import { pendingEmailCode } from "@/lib/accounts/email-code";
import { resendEmailCode, verifyEmailCode } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Enter your email code | Skill Swapper",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "code-format": "Enter all six digits from the latest email.",
  "invalid-code": "That code is incorrect, expired, or already used. Enter your latest code or request a new one.",
  "verification-failed": "We couldn’t complete verification. Try again shortly.",
  "too-many-attempts": "Too many attempts. Wait a few minutes before trying again.",
  wait: "Please wait at least one minute between code requests.",
};

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!accountConfig()) notFound();
  const pending = await pendingEmailCode();
  if (!pending) redirect("/sign-in/?method=code");
  const { notice } = await searchParams;
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  return (
    <AccountShell signedIn={false} title="Enter your email code"
      description={`If a code can be sent to ${pending.email}, it will arrive by email. Check your spam folder if needed.`}>
      {message && <p className="pilot-notice" role="status">{message}</p>}
      <section className="pilot-panel pilot-login pilot-form">
        <form className="pilot-form" action={verifyEmailCode}>
          <label>Six-digit code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
          </label>
          <button type="submit" className="button button-dark">Verify and continue</button>
        </form>
        <form action={resendEmailCode}>
          <button type="submit" className="button">Resend code</button>
        </form>
        <Link href={pending.role ? "/sign-in/#register" : "/sign-in/?method=code"}>Use a different email</Link>
      </section>
    </AccountShell>
  );
}
