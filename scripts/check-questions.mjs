import nextEnv from "@next/env";
import { accountConfig } from "../lib/accounts/config.ts";

nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
const config = accountConfig();
try {
  if (!config)
    throw new Error("Check your four Supabase settings in .env.local.");
  const response = await fetch(config.url + "/rest/v1/rpc/question_feed", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: config.key },
    body: JSON.stringify({
      mode: "new",
      thread: null,
      term: "",
      discipline: "",
      page_no: 1,
    }),
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok)
    throw new Error(
      "Question feed unavailable (HTTP " +
        response.status +
        "). Check the Supabase project and apply any pending migrations through 202612160005_community_questions.sql.",
    );
  const result = await response.json();
  if (
    result?.signed !== false ||
    result?.reviewer !== false ||
    result?.history !== null ||
    !Array.isArray(result.items) ||
    result.items.some(
      (p) =>
        p.state !== "published" ||
        p.mine ||
        p.flags !== null ||
        p.parent !== null ||
        p.pick !== null,
    )
  )
    throw new Error(
      "Unexpected public feed. Check the question migration before sharing this site.",
    );
  console.log(
    "PASS Public questions are available. The guest response contains no review queue or private voting choices.",
  );
} catch (error) {
  console.error(
    "FAIL",
    error instanceof Error
      ? error.message
      : "Could not reach the question service.",
  );
  process.exitCode = 1;
}
