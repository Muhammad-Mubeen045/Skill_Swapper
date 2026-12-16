import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";
import { signOutAccount } from "@/app/account/actions";

export function AccountShell({ title, description, signedIn = true, children }: {
  title: string;
  description: string;
  signedIn?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="pilot-shell">
      <header className="pilot-header">
        <div className="shell">
          <Brand />
          <div className="pilot-header-actions">
            <Link href="/questions/">Questions</Link><Link href={signedIn ? "/account/" : "/sign-in/"}>{signedIn ? "Account" : "Sign in"}</Link>
            {signedIn && <form action={signOutAccount}><button type="submit">Sign out</button></form>}
          </div>
        </div>
      </header>
      <main className="shell pilot-main">
        <h1>{title}</h1>
        <p className="pilot-description">{description}</p>
        {children}
      </main>
    </div>
  );
}
