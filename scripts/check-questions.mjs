import nextEnv from "@next/env";
import { accountConfig } from "../lib/accounts/config.ts";
import { readFeed } from "../lib/questions/service.ts";
import { filters } from "../lib/questions/types.ts";

nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
const config = accountConfig();

async function checkFeed(mode, thread = null) {
  const filter = { ...filters({}, mode), thread };
  const response = await fetch(config.url + "/rest/v1/rpc/question_feed", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: config.key },
    body: JSON.stringify({
      mode,
      thread,
      term: "",
      discipline: "",
      page_no: 1,
    }),
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  }).catch(() => null);
  if (!response)
    throw new Error(
      "Could not reach Supabase. Check the project URL and network connection.",
    );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 404 ||
      ["PGRST202", "42883", "42P01", "3F000"].includes(data?.code)
    ) {
      throw new Error(
        "Question functions or tables unavailable. Check the project URL. Apply only pending SQL files in supabase/migrations in order through 202612160005_community_questions.sql. If already applied, check the API schema cache.",
      );
    }
    if (response.status === 401 || response.status === 403)
      throw new Error(
        "Guest access rejected. Check that the publishable key belongs to this project and question_feed has its original anon grant.",
      );
    if (response.status === 429)
      throw new Error("Too many requests. Wait a minute and try again.");
    throw new Error(
      "Question service returned HTTP " +
        response.status +
        ". Check project health and retry.",
    );
  }
  const result = readFeed(data, filter);
  if (
    typeof result === "string" ||
    result.missing ||
    result.signed ||
    result.reviewer
  )
    throw new Error(
      "Unexpected public response. Check the question migration and permissions before sharing this site.",
    );
  return result;
}

try {
  if (!config)
    throw new Error(
      "Check the four Supabase settings in .env.local and run this command from the project folder.",
    );
  const feed = await checkFeed("new");
  console.log("PASS Guest feed returned only public questions.");
  if (feed.items.length) {
    await checkFeed("discussion", feed.items[0].id);
    console.log("PASS A public discussion and its answers loaded.");
  } else console.log("SKIP No published question to open yet.");
  console.log(
    "Posting needs a verified session. Test it at " +
      config.origin +
      "/questions/ask/ and check My posts for review status.",
  );
} catch (error) {
  console.error(
    "FAIL",
    error instanceof Error ? error.message : "Question service unavailable.",
  );
  process.exitCode = 1;
}
