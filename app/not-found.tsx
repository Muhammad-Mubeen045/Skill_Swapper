import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main className="page-banner" id="main-content">
        <div className="shell">
          <h1>Page not found.</h1>
          <p>
            The address may have changed. Return home or explore the tutor
            catalogue.
          </p>
          <div className="account-actions">
            <Link className="button button-dark" href="/">
              Back to homepage
            </Link>
            <Link className="login-explore" href="/explore">
              Explore tutors
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
