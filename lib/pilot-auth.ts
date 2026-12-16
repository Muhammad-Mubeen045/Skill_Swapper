import "server-only";

import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { accountConfig } from "./accounts/config";
import { logActivity, pilotDb, transaction, type Role } from "./pilot-db";

export const roles = ["learner", "tutor", "admin"] as const;
const credentials = {
  learner: process.env.PILOT_LEARNER_PASSWORD,
  tutor: process.env.PILOT_TUTOR_PASSWORD,
  admin: process.env.PILOT_ADMIN_PASSWORD,
};
const credentialFormat = /^[0-9a-f]{32}:[0-9a-f]{128}$/;
const sessionCookie = "skill-swapper-local-session" + (process.env.SKILL_DEMO ? "-"+process.env.SKILL_DEMO : "");
const lifetimeSeconds = 8 * 60 * 60;
const derive = promisify(scrypt);

export async function requireLocalHost() {
  if (accountConfig() || process.env.SUPABASE_URL || process.env.SKILL_SWAPPER_ORIGIN) notFound();
  const host = (await headers()).get("host");
  if (!host || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host)) notFound();
}

export function localAccountsReady() {
  return roles.every((role) => credentialFormat.test(credentials[role] ?? ""));
}

const digest = (token: string) => createHash("sha256").update(process.env.SKILL_DEMO ?? "").update(token).digest("hex");

export async function currentRole(): Promise<Role | null> {
  await requireLocalHost();
  if (!localAccountsReady()) return null;
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) return null;
  const session = pilotDb()
    .prepare("SELECT role FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .get(digest(token), Date.now()) as { role: Role } | undefined;
  return session?.role ?? null;
}

export async function requireRole(...allowed: Role[]) {
  const role = await currentRole();
  if (!role) redirect("/pilot/");
  if (!allowed.includes(role)) notFound();
  return role;
}

export async function createSession(role: Role, password: string) {
  await requireLocalHost();
  const credential = credentials[role];
  if (!localAccountsReady() || !credential || password.length > 128) return false;

  const db = pilotDb();
  const now = Date.now();
  const cutoff = now - 5 * 60 * 1000;
  const attempt = db.prepare(`
    INSERT INTO failed_signins (role, attempts, since) VALUES (?,1,?)
    ON CONFLICT(role) DO UPDATE SET
      attempts = CASE WHEN since <= ? THEN 1 ELSE attempts + 1 END,
      since = CASE WHEN since <= ? THEN excluded.since ELSE since END
    WHERE since <= ? OR attempts < 8
  `).run(role, now, cutoff, cutoff, cutoff);
  if (attempt.changes === 0) return false;

  const [salt, expected] = credential.split(":");
  const candidate = (await derive(password, salt, 64)) as Buffer;
  if (!timingSafeEqual(candidate, Buffer.from(expected, "hex"))) return false;

  const jar = await cookies();
  const previous = jar.get(sessionCookie)?.value;
  const token = randomBytes(32).toString("base64url");
  transaction(db, () => {
    db.prepare("DELETE FROM failed_signins WHERE role = ?").run(role);
    db.prepare("DELETE FROM sessions WHERE expires_at <= ? OR token_hash = ?")
      .run(now, previous ? digest(previous) : "");
    db.prepare("INSERT INTO sessions (token_hash,role,expires_at) VALUES (?,?,?)")
      .run(digest(token), role, now + lifetimeSeconds * 1000);
    logActivity(db, role, "Signed in", "Local pilot");
  });
  jar.set(sessionCookie, token, { httpOnly: true, sameSite: "strict", path: "/", maxAge: lifetimeSeconds });
  return true;
}

export async function clearSession() {
  const role = await currentRole();
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (role && token) {
    const db = pilotDb();
    transaction(db, () => {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(digest(token));
      logActivity(db, role, "Signed out", "Local pilot");
    });
  }
  jar.delete(sessionCookie);
}
