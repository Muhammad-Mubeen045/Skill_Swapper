import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { accountClient } from "@/lib/accounts/server";
import { Brand } from "@/components/Brand";
import { accountConfig, localDemoEnabled } from "@/lib/accounts/config";
import { SubmitButton } from "@/components/SubmitButton";
import { registerAccount, requestSignInCode, signInAccount } from "@/app/account/actions";

export const metadata: Metadata = {
  title: "Account access | Skill Swapper",
  description:
    "Sign in or join Skill Swapper to ask questions, answer and practise.",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "invalid-signup": "Enter a valid email address and choose an account type.",
  "invalid-email": "Enter a valid email address.",
  "sign-in-failed": "Sign-in failed. Check your details or try an email code.",
  "too-many-attempts": "Too many sign-in attempts. Wait a few minutes and try again.",
  "sign-in-required": "Sign in to continue.",
  "password-updated": "Password updated. Sign in with your new password.",
};

export default async function SignInPage({ searchParams }: {
  searchParams: Promise<{ notice?: string; method?: string }>;
}) {
  const enabled = Boolean(accountConfig());
  const { notice, method } = await searchParams;
  if (enabled && !notice && !method) {
    const client = await accountClient();
    const {data:{user}}=await client.auth.getUser();
    if (user?.email_confirmed_at && !user.is_anonymous) redirect("/account/");
  }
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
            Your account<span>.</span>
          </h1>
          {message && <p className="pilot-notice" role="status">{message}</p>}
          {enabled ? (
            <div className="account-forms">
              {method !== "password" ? (
                <form action={requestSignInCode} className="pilot-form">
                  <h2>Sign in with an email code</h2>
                  <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
                  <SubmitButton pendingText="Requesting code…">Email me a code</SubmitButton>
                  <Link href="/sign-in/?method=password">Use a password</Link>
                  <Link href="#register">New here? Create an account</Link>
                </form>
              ) : (
                <form action={signInAccount} className="pilot-form">
                  <h2>Sign in</h2>
                  <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
                  <label>Password<input type="password" name="password" maxLength={72} autoComplete="current-password" required /></label>
                  <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
                  <Link href="/sign-in/?method=code">Use an email code instead</Link>
                  <Link href="/account/reset/">Forgot password?</Link>
                </form>
              )}
              <form id="register" action={registerAccount} className="pilot-form">
                <h2>Create an account</h2>
                <label>Account type
                  <select name="role" required>
                    <option value="learner">Learner</option>
                    <option value="tutor">Tutor</option>
                  </select>
                </label>
                <label>Email<input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
                <SubmitButton pendingText="Requesting code…">Send verification code</SubmitButton>
              </form>
            </div>
          ) : localDemoEnabled() ? (
            <>
              <p className="login-intro">Use the learner, tutor or admin password from your local demo.</p>
              <div className="account-actions">
                <Link className="button button-dark" href="/pilot/">Sign in to demo</Link>
                <Link className="login-explore" href="/request">Draft a learning request</Link>
              </div>
            </>
          ) : (
            <>
              <p className="pilot-notice" role="status">Account services are currently unavailable. Registration and sign-in will return when the connection is restored.</p>
              <Link className="button button-dark" href="/questions/">Browse community questions</Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

