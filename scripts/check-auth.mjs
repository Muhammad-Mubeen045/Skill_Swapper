import nextEnv from "@next/env";
import { accountConfig } from "../lib/accounts/config.ts";

const fetchOptions = { redirect: "manual" };
const signInPath = "/sign-in/?notice=sign-in-required";

async function checkProvider(config) {
  const response = await fetch(`${config.url}/auth/v1/settings`, {
    ...fetchOptions,
    headers: { apikey: config.key, accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!response?.ok) {
    throw new Error(`Supabase Auth settings unavailable${response ? ` (HTTP ${response.status})` : ""}. Check the project URL, publishable key, and connection.`);
  }

  const settings = await response.json().catch(() => null);
  if (settings?.external?.email !== true || settings?.disable_signup !== false || settings?.mailer_autoconfirm !== false) {
    throw new Error("Check Supabase Auth settings. Enable email signup and keep Confirm email enabled.");
  }
  if (settings.external.anonymous_users === true) {
    throw new Error("Turn off anonymous sign-ins in your Supabase development project before testing email accounts.");
  }
  console.log("PASS Supabase is reachable, email signup is enabled, and confirmation is required.");
}

async function checkLocalRoutes(origin) {
  const routes = ["/sign-in/", "/account/", "/takeoveradmin/"];
  const responses = await Promise.all(routes.map(path => fetch(origin + path, {
    ...fetchOptions,
    signal: AbortSignal.timeout(10_000),
  }))).catch(() => null);
  if (!responses) throw new Error("Local site is unreachable. Run npm run dev and check SKILL_SWAPPER_ORIGIN.");

  const [signIn, ...protectedPages] = responses;
  const html = await signIn.text();
  if (signIn.ok && (/\bname=["']adult["']/i.test(html) || /\b18 or older\b/i.test(html))) {
    throw new Error("The server is showing the old signup form with the age checkbox. Stop the old server, pull GitHub main, and restart from that clone.");
  }
  if (!signIn.ok || !html.includes("Send verification code")) {
    throw new Error("Local sign-in did not show email signup. Restart the updated app and check .env.local.");
  }
  console.log("PASS local sign-in shows email-code signup with no age requirement.");

  for (const [index, response] of protectedPages.entries()) {
    const location = response.headers.get("location");
    const redirectsToSignIn = location && new URL(location, origin).href === origin + signInPath;
    if (response.status < 300 || response.status >= 400 || !redirectsToSignIn ||
        !response.headers.get("cache-control")?.includes("no-store")) {
      throw new Error(`${routes[index + 1]} did not require sign-in with private caching disabled.`);
    }
    console.log(`PASS ${routes[index + 1]} requires sign-in and prevents caching.`);
  }
}

try {
  nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error() {} });
  const config = accountConfig();
  if (!config) {
    throw new Error("Check SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SKILL_SWAPPER_ORIGIN, and ACCOUNT_RECOVERY_SECRET in .env.local.");
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(config.origin).hostname)) {
    throw new Error("Use the loopback origin of your local Skill Swapper server for this check.");
  }
  await checkLocalRoutes(config.origin);
  await checkProvider(config);
  console.log("Ready to test a real signup code. This check does not send an email.");
} catch (error) {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
}
