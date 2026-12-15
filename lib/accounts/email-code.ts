import "server-only";

import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { accountConfig } from "./config";

const cookieName = "ss_pending_email_code";
type RegistrationRole = "learner" | "tutor";
type PendingEmailCode = { email: string; role?: RegistrationRole; requestedAt: number };

export const validEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const registrationRole = (role: unknown): RegistrationRole | undefined =>
  role === "learner" || role === "tutor" ? role : undefined;

export async function pendingEmailCode(): Promise<PendingEmailCode | null> {
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  try {
    const { email, role, requestedAt } = JSON.parse(value);
    if (typeof email !== "string" || !validEmail(email) ||
        typeof requestedAt !== "number" || !Number.isSafeInteger(requestedAt)) return null;
    return { email, role: registrationRole(role), requestedAt };
  } catch {
    return null;
  }
}

export async function rememberEmailCode(email: string, role: RegistrationRole | undefined, requestedAt: number) {
  const config = accountConfig();
  if (!config) notFound();
  (await cookies()).set(cookieName, JSON.stringify({ email, role, requestedAt }), {
    httpOnly: true, secure: config.secure, sameSite: "strict", path: "/", maxAge: 60 * 60,
  });
}

export async function clearEmailCode() {
  (await cookies()).delete(cookieName);
}
