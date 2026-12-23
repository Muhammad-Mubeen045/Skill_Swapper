import test from "node:test";
import assert from "node:assert/strict";
import { accountConfig, hasAccountSettings, localDemoEnabled } from "../lib/accounts/config.ts";

test("account modes fail closed when configuration is partial or production is unconfigured", () => {
  const keys = ["NODE_ENV", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SKILL_SWAPPER_ORIGIN", "ACCOUNT_RECOVERY_SECRET"];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    for (const key of keys) delete process.env[key];
    process.env.NODE_ENV = "development";
    assert.equal(localDemoEnabled(), true);
    process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    assert.equal(hasAccountSettings(), true);
    assert.equal(localDemoEnabled(), false);
    assert.equal(accountConfig(), null);
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SKILL_SWAPPER_ORIGIN = "http://localhost:3000";
    process.env.ACCOUNT_RECOVERY_SECRET = "x".repeat(64);
    assert.equal(accountConfig()?.origin, "http://localhost:3000");
    process.env.SKILL_SWAPPER_ORIGIN = "http://example.org";
    assert.equal(accountConfig(), null);
    for (const key of keys) delete process.env[key];
    process.env.NODE_ENV = "production";
    assert.equal(localDemoEnabled(), false);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
