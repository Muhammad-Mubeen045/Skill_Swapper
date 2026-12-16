import "server-only";
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { accountConfig } from "./config";
const cookieName = "ss_pending_email_code";
type RegistrationRole = "learner" | "tutor";
type PendingEmailCode = {
  email: string;
  role?: RegistrationRole;
  requestedAt: number;
  challenge: string;
};
export const validEmail = (email: string) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const registrationRole = (
  role: unknown,
): RegistrationRole | undefined =>
  role === "learner" || role === "tutor" ? role : undefined;

function mac(body: string, secret: string) {
  return createHmac("sha256", secret)
    .update("email-code-v1:" + body)
    .digest("hex");
}
export async function pendingEmailCode(): Promise<PendingEmailCode | null> {
  const config = accountConfig();
  const raw = (await cookies()).get(cookieName)?.value;
  if (!config || !raw) return null;
  try {
    const [body, tag, ...rest] = raw.split(".");
    if (
      !body ||
      !tag ||
      rest.length ||
      !/^[a-f0-9]{64}$/.test(tag) ||
      !timingSafeEqual(
        Buffer.from(tag),
        Buffer.from(mac(body, config.recoverySecret)),
      )
    )
      return null;
    const { email, role, requestedAt, challenge } = JSON.parse(
      Buffer.from(body, "base64url").toString(),
    );
    if (
      typeof email !== "string" ||
      !validEmail(email) ||
      !Number.isSafeInteger(requestedAt) ||
      requestedAt > Date.now() ||
      Date.now() - requestedAt >= 3600000 ||
      typeof challenge !== "string"
    )
      return null;
    return { email, role: registrationRole(role), requestedAt, challenge };
  } catch {
    return null;
  }
}
export async function rememberEmailCode(
  email: string,
  role: RegistrationRole | undefined,
  requestedAt: number,
) {
  const config = accountConfig();
  if (!config) notFound();
  const body = Buffer.from(
    JSON.stringify({
      email,
      role,
      requestedAt,
      challenge: randomBytes(16).toString("hex"),
    }),
  ).toString("base64url");
  (await cookies()).set(
    cookieName,
    body + "." + mac(body, config.recoverySecret),
    {
      secure: config.secure,
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: 3600,
    },
  );
}
export async function clearEmailCode() {
  (await cookies()).delete(cookieName);
}
