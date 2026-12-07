import Link from "next/link";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div>
          <Brand light />
          <p>One topic. The right person. A better way forward.</p>
        </div>
        <div className="footer-links">
          <Link href="/explore">Explore tutors</Link>
          <Link href="/request">Post a request</Link>
          <Link href="/sign-in">Sign in</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>Skill Swapper · Website preview</span>
        <span>Made for curious minds in Pakistan</span>
      </div>
    </footer>
  );
}
