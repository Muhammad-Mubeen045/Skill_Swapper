import Link from "next/link";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div>
          <Brand light />
          <p>Online tutoring for school, college, and university.</p>
        </div>
        <div className="footer-links">
          <Link href="/lab/">Learning lab</Link><Link href="/#how-it-works">How it works</Link><Link href="/explore">Explore tutors</Link>
          <Link href="/request">Draft a request</Link>
          <Link href="/sign-in">Account access</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>Skill Swapper · Website preview</span>
        <span>Made for curious minds in Pakistan</span>
      </div>
    </footer>
  );
}
