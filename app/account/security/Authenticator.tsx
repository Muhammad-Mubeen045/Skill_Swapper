"use client";

import { useActionState } from "react";
import { startAuthenticatorSetup, verifyAuthenticator } from "../actions";

export function VerifyAuthenticator({ factorId }: { factorId: string }) {
  return (
    <form action={verifyAuthenticator} className="pilot-form">
      <input type="hidden" name="factor_id" value={factorId} />
      <label>Authenticator code
        <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      </label>
      <button className="button button-dark" type="submit">Verify code</button>
    </form>
  );
}

export function EnrollAuthenticator() {
  const [setup, begin, loading] = useActionState(startAuthenticatorSetup, {});
  if (setup.factorId && setup.secret) {
    return (
      <>
        <p>Add a time-based account in your authenticator app and enter this setup key:</p>
        <p className="pilot-notice"><code>{setup.secret}</code></p>
        <VerifyAuthenticator factorId={setup.factorId} />
      </>
    );
  }
  return (
    <form action={begin} className="pilot-form">
      {setup.failed && <p role="alert">Could not start setup. Reload to check your authenticator status.</p>}
      <button type="submit" className="button button-dark" disabled={loading}>Set up authenticator</button>
    </form>
  );
}
