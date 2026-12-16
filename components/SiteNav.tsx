"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./Brand";

export function SiteNav() {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const menuToggle = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="shell nav-inner">
        <Brand />
        <button
          className="menu-toggle"
          type="button"
          ref={menuToggle}
          aria-controls="main-navigation"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>
        <nav
          className={`nav-links ${menuOpen ? "nav-open" : ""}`}
          aria-label="Main navigation"
          id="main-navigation"
        >
          <Link href="/lab/" className={pathname.startsWith("/lab")?"active":""} onClick={()=>setMenuOpen(false)}>Learning lab</Link>
          <Link href="/#teach" onClick={() => setMenuOpen(false)}>
            Teach Pip
          </Link>
          <Link
            className={pathname === "/explore" ? "active" : ""}
            href="/explore"
            aria-current={pathname === "/explore" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Explore tutors
          </Link>
          <Link
            className={pathname === "/request" ? "active" : ""}
            href="/request"
            aria-current={pathname === "/request" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Draft a request
          </Link>
          <Link
            className="nav-sign-in"
            href="/sign-in"
            onClick={() => setMenuOpen(false)}
          >
            Account access
          </Link>
        </nav>
      </div>
    </header>
  );
}
