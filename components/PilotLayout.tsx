import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { signOut } from "@/app/pilot/actions";
import type { Role } from "@/lib/pilot-db";

export function PilotLayout({
  title,
  role,
  description,
  children,
}: {
  title: string;
  role?: Role | null;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="pilot-shell">
      <header className="pilot-header">
        <div className="shell">
          <Brand />
          <div className="pilot-header-actions">
            <Link href="/">Homepage</Link>
            {role && <form action={signOut}><button type="submit">Sign out</button></form>}
          </div>
        </div>
      </header>
      <main id="main-content" className="shell pilot-main">
        <p className="eyebrow">Skill Swapper local pilot</p>
        <h1>{title}</h1>
        <p className="pilot-description">{description}</p>
        {children}
      </main>
    </div>
  );
}
