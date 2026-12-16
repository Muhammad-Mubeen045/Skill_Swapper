import "server-only";
import { headers } from "next/headers";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { accountConfig } from "@/lib/accounts/config";
import { accountClient } from "@/lib/accounts/server";
import { currentRole } from "@/lib/pilot-auth";
import { readFeed, requestBoard } from "./service";
import type { Filter } from "./types";
import type { createBoard } from "./demo";

const g = globalThis as typeof globalThis & {
  skillBoard?: ReturnType<typeof createBoard>;
};
export function signInPath() {
  return accountConfig() ? "/sign-in/" : "/pilot/";
}
async function localBoardAllowed() {
  const host = (await headers()).get("host") ?? "";
  return (
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) &&
    !process.env.SUPABASE_URL &&
    !process.env.SUPABASE_PUBLISHABLE_KEY &&
    !process.env.SKILL_SWAPPER_ORIGIN
  );
}

// A new question only needs identity. A feed outage should not prevent drafting.
export async function composerLogin() {
  if (!accountConfig())
    return (await localBoardAllowed()) && (await currentRole())
      ? null
      : signInPath();
  try {
    const client = await accountClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    if (user?.email_confirmed_at && !user.is_anonymous) return null;
  } catch {
    /* The database still verifies identity on every submission. */
  }
  return signInPath();
}

async function call(method: "feed" | "change", args: Record<string, unknown>) {
  if (accountConfig()) {
    const client = await accountClient();
    const rpc = method === "change" ? "question_change" : "question_feed";
    return requestBoard(method, (signal) =>
      client.rpc(rpc, args).abortSignal(signal).retry(false),
    );
  }
  if (!(await localBoardAllowed())) return "setup";
  const role = await currentRole();
  if (!role && method === "change") return "forbidden";
  const { createBoard } = await import("./demo");
  const dir = join(process.cwd(), ".pilot-data");
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const db = await (g.skillBoard ??= createBoard(
    join(dir, "questions-v1"),
  ).catch((err) => {
    delete g.skillBoard;
    throw err;
  }));
  try {
    return await db.call(
      role,
      method,
      method === "feed"
        ? [args.mode, args.thread, args.term, args.discipline, args.page_no]
        : [args.kind, JSON.stringify(args.payload)],
    );
  } catch (err) {
    if ((err as { code?: string }).code === "42501") return "forbidden";
    throw err;
  }
}
export async function getFeed(f: Filter) {
  try {
    const data = await call("feed", {
      mode: f.mode,
      thread: f.thread ?? null,
      term: f.term,
      discipline: f.discipline,
      page_no: f.page,
    });
    const result = readFeed(data, f);
    if (result === "setup")
      console.error(
        "Question service is not configured. Run npm run check:questions.",
      );
    return result;
  } catch {
    console.error("Question service unavailable");
    return "offline" as const;
  }
}
export async function change(
  kind: string,
  payload: Record<string, string>,
): Promise<string> {
  const result = await call("change", { kind, payload });
  const statuses = [
    "submitted",
    "withdrawn",
    "updated",
    "reviewed",
    "reported",
    "slow",
    "daily",
    "duplicate",
    "forbidden",
    "privacy",
    "options",
    "unavailable",
    "already",
    "invalid",
    "setup",
  ];
  return typeof result === "string" && statuses.includes(result)
    ? result
    : "offline";
}
