import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountShell } from "@/components/AccountShell";
import { accountConfig } from "@/lib/accounts/config";
import { validRecovery } from "@/lib/accounts/recovery";
import { accountClient } from "@/lib/accounts/server";
import { emailPasswordReset, setRecoveredPassword } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset password | Skill Swapper",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "invalid-email": "Enter a valid email address.",
  "check-email": "If that address has an account, check its inbox for a password reset link.",
  "send-failed": "Password reset is temporarily unavailable. Try again shortly.",
  expired: "The recovery session expired. Request another link.",
  "invalid-password": "Enter matching passwords of at least 12 characters and at most 72 bytes.",
  "update-failed": "The password could not be changed. Try a different password.",
};

export default async function ResetPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  if (!accountConfig()) notFound();
  const client = await accountClient();
  const id = (await client.auth.getClaims()).data?.claims.session_id;
  const resetting = typeof id === "string" && await validRecovery(id);
  const { notice } = await searchParams;
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  return (
    <AccountShell
      signedIn={false}
      title={resetting ? "Set a new password" : "Reset your password"}
      description={resetting ? "Use a password of at least 12 characters." : "Enter your account email to request a reset link."}
    >
      {message && <p className="pilot-notice" role="status">{message}</p>}
      <section className="pilot-panel pilot-login">
        {resetting ? (
          <form action={setRecoveredPassword} className="pilot-form">
            <label>New password<input type="password" name="password" minLength={12} maxLength={72} autoComplete="new-password" required /></label>
            <label>Confirm new password<input type="password" name="confirm_password" minLength={12} maxLength={72} autoComplete="new-password" required /></label>
            <button type="submit" className="button button-dark">Save password</button>
          </form>
        ) : (
          <form action={emailPasswordReset} className="pilot-form">
            <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
            <button type="submit" className="button button-dark">Send reset link</button>
          </form>
        )}
      </section>
    </AccountShell>
  );
}
