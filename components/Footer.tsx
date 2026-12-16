import Link from "next/link";
import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div>
          <Brand light />
          <p>Questions and lessons for curious minds.</p>
        </div>
        <div className="footer-links">
          <Link href="/subjects/">Subjects</Link>
          <Link href="/questions/">Questions</Link>
          <Link href="/lab/">Learning lab</Link>
          <Link href="/explore/">Explore tutors</Link>
          <Link href="/request">Draft a request</Link>
          <Link href="/sign-in">Account</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© Skill Swapper</span>
        <span>Made in Pakistan</span>
      </div>
    </footer>
  );
}
