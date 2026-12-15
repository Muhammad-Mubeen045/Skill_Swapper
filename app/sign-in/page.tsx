import Link from "next/link";
import type { Metadata } from "next";
import { Brand } from "@/components/Brand";
import { accountConfig } from "@/lib/accounts/config";
import { registerAccount, signInAccount } from "@/app/account/actions";

export const metadata: Metadata = {
  title: "Account access | Skill Swapper",
  description:
    "Check account availability and explore the Skill Swapper preview.",
};

const notices: Record<string, string> = {
  "invalid-signup": "Enter a valid email, a password of at least 12 characters, and confirm that you’re 18 or older.",
  "setup-error": "Email confirmation must be enabled before this sign-up form can accept accounts.",
  "signup-error": "We couldn’t start registration. Check your email and try again shortly.",
  "check-email": "Check your email for a confirmation link if registration is available for that address.",
  "sign-in-failed": "Sign-in failed. Check your password and confirm your email from the link we sent.",
  "sign-in-required": "Sign in to continue.",
  "password-updated": "Password updated. Sign in with your new password.",
};

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const enabled = Boolean(accountConfig());
  const { notice } = await searchParams;
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null;
  return (
    <main className="login-page">
      <section className="login-art" aria-label="Skill Swapper">
        <div className="login-art-top">
          <Brand light animated />
        </div>
        <div className="login-movement" aria-hidden="true">
          <div className="login-ring login-ring-one" />
          <div className="login-ring login-ring-two" />
          <div className="login-core">✳</div>
        </div>
      </section>
      <section className="login-form-side">
        <div className="login-top-link">
          <Link href="/">Back to homepage</Link>
        </div>
        <div className="login-form-wrap">
          <h1>
            Account access<span>.</span>
          </h1>
          {message && <p className="pilot-notice" role="status">{message}</p>}
          {enabled ? (
            <div className="account-forms">
              <form action={signInAccount} className="pilot-form">
                <h2>Sign in</h2>
                <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
                <label>Password<input type="password" name="password" maxLength={72} autoComplete="current-password" required /></label>
                <button className="button button-dark" type="submit">Sign in</button>
                <Link href="/account/reset/">Forgot password?</Link>
              </form>
              <form id="register" action={registerAccount} className="pilot-form">
                <h2>Create an account</h2>
                <label>Account type
                  <select name="role" required>
                    <option value="learner">Learner</option>
                    <option value="tutor">Tutor</option>
                  </select>
                </label>
                <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
                <label>Password (12 characters minimum)
                  <input type="password" name="password" minLength={12} maxLength={72} autoComplete="new-password" required />
                </label>
                <label className="account-check"><input type="checkbox" name="adult" value="yes" required /> I am 18 or older.</label>
                <button className="button button-dark" type="submit">Create account</button>
              </form>
            </div>
          ) : (
            <>
              <p className="login-intro">Use the local pilot to test learner, tutor, and admin workflows with generated accounts.</p>
              <div className="account-actions">
                <Link className="button button-dark" href="/pilot/">Open the local pilot</Link>
                <Link className="login-explore" href="/request">Draft a learning request</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
