import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { accountConfig } from "./config";

const cookieName = "ss_account_recovery";
const duration = 10 * 60;

function signature(sessionId: string, expires: number, secret: string): string {
  return createHmac("sha256", secret).update(`${sessionId}:${expires}`).digest("hex");
}

export async function issueRecovery(sessionId: string) {
  const config = accountConfig();
  if (!config || !sessionId) return false;

  const expires = Math.floor(Date.now() / 1000) + duration;
  (await cookies()).set(cookieName, `${expires}.${signature(sessionId, expires, config.recoverySecret)}`, {
    httpOnly: true, secure: config.secure, sameSite: "strict", path: "/", maxAge: duration,
  });
  return true;
}

export async function validRecovery(sessionId: string) {
  const config = accountConfig();
  const value = (await cookies()).get(cookieName)?.value;
  if (!config || !value || !sessionId || !/^\d{10}\.[a-f0-9]{64}$/.test(value)) return false;

  const [timestamp, received] = value.split(".");
  const expires = Number(timestamp);
  return expires > Date.now() / 1000 && timingSafeEqual(
    Buffer.from(received, "hex"),
    Buffer.from(signature(sessionId, expires, config.recoverySecret), "hex"),
  );
}

export async function clearRecovery() {
  (await cookies()).delete(cookieName);
}
