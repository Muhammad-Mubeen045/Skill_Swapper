import assert from "node:assert/strict";
import { test } from "node:test";
import { emailCodeValue } from "../lib/accounts/code-value.ts";

test("pasted email codes preserve every digit and leading zeroes", () => {
  for (let length = 6; length <= 10; length++) {
    const code = "0123456789".slice(0, length);
    assert.equal(emailCodeValue(code), code);
  }
  assert.equal(emailCodeValue("00 12-4567"), "00124567");
});

test("reject non-numeric or incorrectly sized codes without truncation", () => {
  for (const value of [
    "",
    "12345",
    "12345678901",
    "0000x999",
    "123/456",
    "123456" + "-".repeat(32),
  ]) {
    assert.equal(emailCodeValue(value), null);
  }
});
