import Link from "next/link";
import { Brand } from "@/components/Brand";

export default function SignInPage() {
  return (
    <main className="login-page">
      <section className="login-art">
        <div className="login-art-top">
          <Brand light animated />
          <span>THE LEARNING EXCHANGE</span>
        </div>
        <div className="login-movement" aria-hidden="true">
          <div className="login-ring login-ring-one" />
          <div className="login-ring login-ring-two" />
          <div className="login-core">✳</div>
        </div>
        <div className="login-art-copy">
          <p>Two minds. One moment of clarity.</p>
          <h1>
            Good things
            <br />
            happen when
            <br />
            <em>we learn together.</em>
          </h1>
        </div>
        <span className="login-art-bottom">SKILL SWAPPER / PAKISTAN</span>
      </section>
      <section className="login-form-side">
        <div className="login-top-link">
          <Link href="/">Back to website</Link>
        </div>
        <div className="login-form-wrap">
          <div className="login-status">ACCOUNT ACCESS · COMING NEXT</div>
          <h2>
            Welcome back<span>.</span>
          </h2>
          <p className="login-intro">
            The sign-in experience is ready for review. Secure student, guardian
            and tutor accounts are the next build phase.
          </p>
          <div className="login-demo-fields">
            <label>
              Email address
              <input
                type="email"
                autoComplete="off"
                placeholder="you@example.com"
                disabled
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="off"
                placeholder="Enter your password"
                disabled
              />
            </label>
            <button disabled type="button" className="button button-dark">
              Sign in
            </button>
          </div>
          <div className="login-explanation">
            <span>✳</span>
            <p>
              We’ll enable this form when identity checks, account recovery and
              protected user data are connected.
            </p>
          </div>
          <Link className="login-explore" href="/explore">
            In the meantime, explore the website{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="login-foot">
          A place for school, college and university learners.
        </div>
      </section>
    </main>
  );
}
