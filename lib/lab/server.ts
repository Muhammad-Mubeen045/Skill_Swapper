import "server-only";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { headers } from "next/headers";
import { accountConfig } from "../accounts/config";
import { accountClient } from "../accounts/server";
import { currentRole } from "../pilot-auth";
import { lessons } from "../pip/lessons";
import { LabStore, type Member } from "./store";

const stores = new Map<string, LabStore>();
function openStore(realm: string) {
  const existing = stores.get(realm);
  if (existing) return existing;
  const folder = join(process.cwd(), ".pilot-data");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const db = new LabStore(
    join(folder, "learning-" + realm + ".sqlite"),
    lessons,
  );
  stores.set(realm, db);
  return db;
}

async function identity(demo: boolean): Promise<Member | null> {
  if (demo) {
    const role = await currentRole();
    return role
      ? {
          id: "demo-" + role,
          role,
          teacher: role === "tutor",
          moderator: role === "admin",
        }
      : null;
  }
  const client = await accountClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user?.email_confirmed_at || user.is_anonymous) return null;
  const [profile, admin] = await Promise.all([
    client
      .from("marketplace_profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle(),
    client.rpc("is_marketplace_admin"),
  ]);
  const role = profile.data?.role;
  if (profile.error || !["tutor", "learner"].includes(role)) return null;
  let teacher = false,
    moderator = false;
  if (role === "tutor") {
    const application = await client
      .from("marketplace_tutor_applications")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    teacher = !application.error && application.data?.status === "approved";
  }
  if (!admin.error && admin.data === true) {
    const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    moderator =
      !assurance.error &&
      assurance.data.currentLevel === "aal2" &&
      assurance.data.nextLevel === "aal2";
  }
  return { id: user.id, role, teacher, moderator };
}

export async function labSession() {
  const config = accountConfig();
  const host = (await headers()).get("host") ?? "";
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
  // The shared lab runs on a single loopback server until durable hosted storage is configured.
  if (
    !local ||
    config?.secure ||
    (!config &&
      (process.env.SUPABASE_URL || process.env.SKILL_SWAPPER_ORIGIN)) ||
    (config && config.origin !== "http://" + host)
  )
    return null;
  const demo = !config;
  const realm = demo
    ? "demo"
    : createHash("sha256").update(config.url).digest("hex").slice(0, 20);
  return { store: openStore(realm), member: await identity(demo), demo };
}
