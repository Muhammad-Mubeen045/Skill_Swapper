"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./Brand";

export function SiteNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Brand />
        <button
          className="menu-toggle"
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
        >
          <Link
            className={pathname === "/explore" ? "active" : ""}
            href="/explore"
            onClick={() => setMenuOpen(false)}
          >
            Explore tutors
          </Link>
          <Link
            className={pathname === "/request" ? "active" : ""}
            href="/request"
            onClick={() => setMenuOpen(false)}
          >
            Post a request
          </Link>
          <a href="/#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
          <Link
            className="nav-sign-in"
            href="/sign-in"
            onClick={() => setMenuOpen(false)}
          >
            Sign in <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
