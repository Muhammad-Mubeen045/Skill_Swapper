import { randomBytes, scryptSync } from "node:crypto";
import { writeFileSync } from "node:fs";

const accounts = ["ADMIN", "LEARNER", "TUTOR"].map((role) => {
  const password = randomBytes(18).toString("base64url");
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { role, password, setting: `PILOT_${role}_PASSWORD=${salt}:${hash}` };
});

try {
  writeFileSync(".env.local", accounts.map(({ setting }) => setting).join("\n") + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  console.log("Local pilot passwords (keep these private):");
  for (const { role, password } of accounts) console.log(`  ${role}: ${password}`);
  console.log("\nStart the site with npm run dev, then open http://localhost:3000/pilot/");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error(".env.local already exists. Setup left it as is. Use your previously generated passwords.");
  process.exitCode = 1;
}
