import Link from "next/link";
import type { Metadata } from "next";
import { Brand } from "@/components/Brand";

export const metadata: Metadata = {
  title: "Account access | Skill Swapper",
  description:
    "Check account availability and explore the Skill Swapper preview.",
};

export default function SignInPage() {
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
          <p className="login-intro">
            Sign-up and sign-in are in development. In this preview you can
            browse sample profiles and save a learning request on this device.
          </p>
          <div className="account-actions">
            <Link className="button button-dark" href="/explore">
              Explore sample tutors
            </Link>
            <Link className="login-explore" href="/request">
              Draft a learning request
            </Link>
          </div>
          <div className="login-explanation">
            <p>
              When accounts open, parents and guardians will manage bookings for
              younger learners. Tutors will apply for approval before accepting
              lessons.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
