import type { Metadata } from "next";
import { AccountShell } from "@/components/AccountShell";
import { requireMarketplaceAdmin } from "@/lib/accounts/server";
import { EnrollAuthenticator, VerifyAuthenticator } from "./Authenticator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin verification | Skill Swapper",
  robots: { index: false, follow: false },
};

export default async function SecurityPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { client } = await requireMarketplaceAdmin();
  const { data, error } = await client.auth.mfa.listFactors();
  const { notice } = await searchParams;
  const verifiedFactor = data?.totp[0];

  return (
    <AccountShell title="Verify admin access" description="An authenticator code is required for admin actions.">
      {notice === "invalid-code" && <p className="pilot-notice" role="alert">The code couldn’t be verified. Enter the current code or restart authenticator setup.</p>}
      <section className="pilot-panel pilot-login">
        {error ? <p role="alert">Authenticator settings are unavailable. Try again shortly.</p>
          : verifiedFactor ? <VerifyAuthenticator factorId={verifiedFactor.id} /> : <EnrollAuthenticator />}
      </section>
    </AccountShell>
  );
}
