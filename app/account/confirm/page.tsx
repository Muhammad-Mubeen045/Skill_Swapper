import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AccountShell } from "@/components/AccountShell";
import { accountConfig } from "@/lib/accounts/config";
import { confirmAccountEmail } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm email | Skill Swapper",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ConfirmPage({ searchParams }: {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}) {
  if (!accountConfig()) notFound();
  const { token_hash: token, type } = await searchParams;
  const valid = typeof token === "string" && /^[a-zA-Z0-9_-]{12,256}$/.test(token) &&
    (type === "email" || type === "recovery");
  const recovery = type === "recovery";

  return (
    <AccountShell
      signedIn={false}
      title={recovery ? "Confirm password reset" : "Confirm your email"}
      description={valid ? "Continue to use the link you requested." : "This link is incomplete, expired, or already used."}
    >
      <section className="pilot-panel pilot-login">
        {valid ? (
          <form action={confirmAccountEmail}>
            <input type="hidden" name="token_hash" value={token} />
            <input type="hidden" name="type" value={type} />
            <button type="submit" className="button button-dark">{recovery ? "Continue to reset" : "Confirm email"}</button>
          </form>
        ) : <Link className="button button-dark" href="/sign-in/">Return to sign-in</Link>}
      </section>
    </AccountShell>
  );
}
