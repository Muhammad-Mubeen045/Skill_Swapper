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
          <Link
            href="/subjects/"
            aria-current={pathname === "/subjects" ? "page" : undefined}
            className={pathname === "/subjects" ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Subjects
          </Link>
          <Link
            href="/questions/"
            aria-current={
              pathname.startsWith("/questions") ? "page" : undefined
            }
            className={pathname.startsWith("/questions") ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Questions
          </Link>
          <Link
            href="/lab/"
            className={pathname.startsWith("/lab") ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            Learning lab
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
            className="nav-sign-in"
            href="/sign-in"
            onClick={() => setMenuOpen(false)}
          >
            Account
          </Link>
        </nav>
      </div>
    </header>
  );
}
