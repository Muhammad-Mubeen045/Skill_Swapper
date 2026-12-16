import { test } from "node:test";
import assert from "node:assert/strict";
import { readFeed, requestBoard } from "../lib/questions/service.ts";
import {
  filters,
  subjectName,
  subjectPath,
  subjects,
} from "../lib/questions/types.ts";

const success = {
  status: 200,
  error: null,
  data: {
    items: [],
    thread: null,
    history: null,
    more: false,
    reviewer: false,
    signed: false,
  },
};
const unavailable = { status: 503, error: {}, data: null };
test("one bounded retry for the feed, no retries after an uncertain submission", async () => {
  const calls = [];
  const get = async (signal) => {
    calls.push(signal);
    return calls.length === 1 ? unavailable : success;
  };
  assert.equal(await requestBoard("feed", get), success.data);
  assert.equal(calls.length, 2);
  assert.equal(calls[0], calls[1]);
  assert.ok(calls[0] instanceof AbortSignal);
  calls.length = 0;
  assert.equal(await requestBoard("change", get), "offline");
  assert.equal(calls.length, 1);
  assert.equal(
    await requestBoard("change", async () => {
      throw new Error("transport");
    }),
    "offline",
  );
});
test("separate missing RPCs, access failures, limits and broken responses", async () => {
  for (const [status, code, expected] of [
    [404, "PGRST202", "setup"],
    [403, "42501", "forbidden"],
    [401, "PGRST303", "forbidden"],
    [429, "", "slow"],
  ]) {
    const result = await requestBoard("feed", async () => ({
      data: null,
      status,
      error: { code },
    }));
    assert.equal(readFeed(result, filters({})), expected);
  }
  const page = success.data;
  for (const data of [
    null,
    {},
    "text",
    { ...page, items: [{}] },
    { ...page, reviewer: true },
    { ...page, history: [] },
  ]) {
    assert.equal(readFeed(data, filters({})), "offline");
  }
  assert.equal(readFeed(page, filters({})), page);
  assert.equal(readFeed({ missing: true }, filters({})), "offline");
  assert.equal(
    readFeed({ missing: true }, filters({}, "discussion")).missing,
    true,
  );
});
test("subject names round trip between filters, drafts and questions", () => {
  for (const subject of subjects) {
    assert.equal(subjectName(" " + subject.toLowerCase() + " "), subject);
    const url = new URL(
      subjectPath("/questions/ask/", subject),
      "http://localhost",
    );
    assert.equal(
      filters(Object.fromEntries(url.searchParams)).discipline,
      subject,
    );
  }
  assert.equal(subjectPath("/questions/", "Business&sort=mine"), "/questions/");
});
