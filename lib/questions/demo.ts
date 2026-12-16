// Only used by loopback demos and integration tests. Run the actual forum
// migration as a database owner, then use per-transaction, unprivileged roles.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const users = {
  learner: "00000000-0000-4000-8000-000000000001",
  tutor: "00000000-0000-4000-8000-000000000002",
  admin: "00000000-0000-4000-8000-000000000003",
  reviewer: "00000000-0000-4000-8000-000000000004",
  unverified: "00000000-0000-4000-8000-000000000005",
};
export type DemoRole = keyof typeof users;
export async function createBoard(directory?: string) {
  const db = new PGlite(directory);
  await db.waitReady;
  const exists = await db.query<{ ready: boolean }>(
    "select to_regnamespace('skill_forum') is not null ready",
  );
  if (!exists.rows[0].ready) {
    await db.exec(`
  begin;
  create schema auth;
  create role anon;create role authenticated;
  create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
  create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',current_setting('app.aal',true))$$;
  grant usage on schema auth to anon, authenticated;
  commit;`);
    for (const file of [
      "202612150001_marketplace_accounts.sql",
      "202612150002_remove_adult_attestation.sql",
      "202612150003_require_verified_email.sql",
      "202612160004_independent_tutor_review.sql",
      "202612160005_community_questions.sql",
    ]) {
      await db.exec(
        await readFile(
          join(process.cwd(), "supabase", "migrations", file),
          "utf8",
        ),
      );
    }
    await db.transaction(async (tx) => {
      for (const [role, id] of Object.entries(users)) {
        await tx.query(
          "insert into auth.users values($1,$2,case when $3 then now() else null end,$4)",
          [
            id,
            role + "@example.invalid",
            role !== "unverified",
            JSON.stringify({
              account_role: role === "tutor" ? "tutor" : "learner",
            }),
          ],
        );
      }
      await tx.query("insert into public.marketplace_admins values($1),($2)", [
        users.admin,
        users.reviewer,
      ]);
      await tx.query(
        "insert into public.marketplace_tutor_applications(user_id,subject,introduction,status) values($1,'Mathematics','Teaching fractions through everyday examples.','approved')",
        [users.tutor],
      );
    });
  }
  async function call(
    role: DemoRole | null,
    method: "feed" | "change",
    args: unknown[],
    mfa = true,
  ) {
    return db.transaction(async (tx) => {
      await tx.exec(
        role ? "set local role authenticated" : "set local role anon",
      );
      await tx.query(
        "select set_config('app.uid',$1,true),set_config('app.aal',$2,true)",
        [
          role ? users[role] : "",
          mfa && (role === "admin" || role === "reviewer") ? "aal2" : "aal1",
        ],
      );
      const res = await tx.query<{ result: unknown }>(
        method === "feed"
          ? "select public.question_feed($1,$2,$3,$4,$5) result"
          : "select public.question_change($1,$2) result",
        args,
      );
      return res.rows[0].result;
    });
  }
  return { call, close: () => db.close() };
}
