import "server-only";
import { headers } from "next/headers";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { accountConfig } from "@/lib/accounts/config";
import { accountClient } from "@/lib/accounts/server";
import { currentRole } from "@/lib/pilot-auth";
import type { Feed, Filter } from "./types";
import type { createBoard } from "./demo";

const g = globalThis as typeof globalThis & {
  skillBoard?: ReturnType<typeof createBoard>;
};
export function signInPath() {
  return accountConfig() ? "/sign-in/" : "/pilot/";
}
async function call(method: "feed" | "change", args: Record<string, unknown>) {
  if (accountConfig()) {
    const client = await accountClient();
    const rpc = method === "change" ? "question_change" : "question_feed";
    const { data, error } = await client.rpc(rpc, args);
    if (error) {
      if (error.code === "42501") return "forbidden";
      console.error("Question service", error.code || "unavailable");
      return null;
    }
    return data;
  }
  const host = (await headers()).get("host") ?? "";
  if (
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host) ||
    process.env.SUPABASE_URL ||
    process.env.SKILL_SWAPPER_ORIGIN ||
    process.env.SUPABASE_PUBLISHABLE_KEY
  )
    return null;
  const role = await currentRole();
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
export async function getFeed(f: Filter): Promise<Feed | "forbidden" | null> {
  try {
    return await call("feed", {
      mode: f.mode,
      thread: f.thread ?? null,
      term: f.term,
      discipline: f.discipline,
      page_no: f.page,
    });
  } catch {
    console.error("Question service unavailable");
    return null;
  }
}
export async function change(
  kind: string,
  payload: Record<string, string>,
): Promise<string> {
  const result = await call("change", { kind, payload });
  return typeof result === "string" ? result : "offline";
}
