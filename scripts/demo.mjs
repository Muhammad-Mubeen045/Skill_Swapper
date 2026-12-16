// Session-only role credentials. Leave the user's Supabase file untouched.
import { randomBytes, scryptSync } from "node:crypto";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const env = { ...process.env };
for (const name of [
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "ACCOUNT_RECOVERY_SECRET",
  "SKILL_SWAPPER_ORIGIN",
])
  env[name] = "";
for (const role of ["LEARNER", "TUTOR", "ADMIN"]) {
  const password = randomBytes(12).toString("base64url");
  const salt = randomBytes(16).toString("hex");
  env["PILOT_" + role + "_PASSWORD"] =
    salt + ":" + scryptSync(password, salt, 64).toString("hex");
  console.log(role + "   " + password);
}
console.log(
  "Local demo only. Open http://localhost:3000/pilot/ and keep these passwords private.",
);
env.SKILL_DEMO = randomBytes(12).toString("hex");
const child = spawn(
  process.execPath,
  [
    createRequire(import.meta.url).resolve("next/dist/bin/next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3000",
  ],
  { stdio: "inherit", env },
);
child.on("exit", (code) => {
  process.exitCode = code ?? 0;
});
