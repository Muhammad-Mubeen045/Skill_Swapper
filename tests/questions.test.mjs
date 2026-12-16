import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { createBoard } from "../lib/questions/demo.ts";
import { filters, link } from "../lib/questions/types.ts";
let db;
before(async () => {
  db = await createBoard();
});
after(async () => {
  await db?.close();
});
const feed = (
  actor,
  mode = "new",
  thread = null,
  term = "",
  discipline = "",
  page = 1,
  mfa = true,
) => db.call(actor, "feed", [mode, thread, term, discipline, page], mfa);
const change = (actor, kind, payload, mfa = true) =>
  db.call(actor, "change", [kind, JSON.stringify(payload)], mfa);
const ask = {
  title: "Will the room cool faster with the door open?",
  subject: "Science",
  style: "challenge",
  body: "The hallway is warmer than the room. Which direction will the heat flow?",
  a: "Open the door",
  b: "Close the door",
};
const answer = {
  style: "experiment",
  body: "Measure the temperature difference, and repeat with the door closed.",
};
async function publish(actor, post) {
  const kind = post.id ? "answer" : "ask";
  assert.equal(await change(actor, kind, post), "submitted");
  const p = (await feed("admin", "review")).items.find(
    (i) => i.body === post.body,
  );
  assert.ok(p);
  assert.equal(await change("admin", "publish", { id: p.id }), "reviewed");
  return p;
}
test("board filters restrict unexpected values and preserve search during paging", () => {
  const f = filters({
    sort: "review",
    subject: "Physics",
    q: " a & b ",
    page: "-100",
  });
  assert.equal(f.mode, "new");
  assert.equal(f.discipline, "");
  assert.equal(f.page, 1);
  assert.equal(link({ ...f, page: 2 }), "/questions/?q=a+%26+b&page=2");
});
test("anonymous readers and unverified accounts cannot contribute or read private queues", async () => {
  const guest = await feed(null);
  assert.equal(guest.items.length, 3);
  assert.equal(guest.signed, false);
  assert.equal(guest.reviewer, false);
  for (const who of [null, "unverified"]) {
    await assert.rejects(change(who, "ask", ask), (e) => e.code === "42501");
    await assert.rejects(feed(who, "mine"), (e) => e.code === "42501");
  }
  await assert.rejects(feed("learner", "review"), (e) => e.code === "42501");
  await assert.rejects(
    feed("admin", "review", null, "", "", 1, false),
    (e) => e.code === "42501",
  );
});
test("private submission, independent review and verified tutor attribution", async () => {
  assert.equal(await change("learner", "ask", ask), "submitted");
  assert.equal(await change("learner", "ask", ask), "duplicate");
  const own = (await feed("learner", "mine")).items[0];
  assert.equal(own.state, "pending");
  assert.equal((await feed(null, "discussion", own.id)).missing, true);
  assert.equal((await feed("tutor", "mine")).items.length, 0);
  assert.equal(await change("learner", "publish", own), "forbidden");
  assert.equal(await change("admin", "publish", own, false), "forbidden");
  assert.equal(await change("admin", "publish", own), "reviewed");
  assert.equal(await change("admin", "publish", own), "unavailable");
  assert.equal(
    (await feed(null, "open", null, "hallway", "Science")).items.length,
    1,
  );
  const reply = await publish("tutor", { ...answer, id: own.id });
  const visible = await feed(null, "discussion", own.id);
  assert.equal(visible.items[0].teacher, true);
  assert.equal(visible.items[0].id, reply.id);
  assert.equal(
    (await feed(null, "open", null, "hallway", "Science")).items.length,
    0,
  );
  assert.equal((await feed(null, "tutors")).items[0].id, reply.id);
  assert.doesNotMatch(
    JSON.stringify(visible),
    /@example|00000000-0000-4000-8000-00000000000|raw_user_meta/,
  );
  assert.equal(await change("tutor", "accept", reply), "forbidden");
  assert.equal(await change("learner", "accept", reply), "updated");
  assert.equal((await feed(null, "discussion", own.id)).items[0].chosen, true);
});
test("predictions cannot be changed or linked to identities, votes are unique", async () => {
  const q = (await feed("learner", "mine")).items[0];
  assert.equal(await change("learner", "vote", q), "forbidden");
  assert.equal(
    await change("learner", "predict", { id: q.id, pick: "b" }),
    "forbidden",
  );
  for (const role of ["tutor", "admin"]) {
    assert.equal(
      await change(role, "predict", { id: q.id, pick: "a" }),
      "updated",
    );
    assert.equal(
      await change(role, "predict", { id: q.id, pick: "b" }),
      "already",
    );
  }
  assert.equal((await feed("tutor", "discussion", q.id)).thread.results, null);
  await change("reviewer", "predict", { id: q.id, pick: "b" });
  assert.deepEqual(
    (await feed("tutor", "discussion", q.id)).thread.results,
    [2, 1],
  );
  assert.equal((await feed(null, "discussion", q.id)).thread.results, null);
  await change("tutor", "vote", q);
  await change("tutor", "vote", q);
  assert.equal((await feed(null, "popular")).items[0].votes, 1);
  await change("tutor", "unvote", q);
  assert.equal((await feed(null, "discussion", q.id)).thread.votes, 0);
});
test("reports, dismissals and hiding remove accepted answers and prevent hidden threads leaking via search", async () => {
  const post = (await feed(null, "tutors")).items[0];
  const reason = { id: post.id, reason: "Misleading" };
  assert.equal(await change("learner", "report", reason), "reported");
  assert.equal(await change("learner", "report", reason), "already");
  assert.deepEqual((await feed("admin", "review")).items[0].flags, [
    "Misleading",
  ]);
  assert.equal((await feed(null, "tutors")).items[0].flags, null);
  assert.equal(await change("admin", "dismiss", post), "reviewed");
  assert.equal(await change("learner", "hide", post), "forbidden");
  assert.equal(await change("admin", "hide", post), "reviewed");
  assert.equal((await feed(null, "discussion", post.parent)).thread.answers, 0);
  assert.equal((await feed(null, "tutors")).items.length, 0);
  await publish("tutor", {
    ...answer,
    id: post.parent,
    body: "A second observation is possible with a thermometer.",
  });
  assert.equal(
    await change("learner", "withdraw", { id: post.parent }),
    "withdrawn",
  );
  assert.equal((await feed(null, "discussion", post.parent)).missing, true);
  assert.equal((await feed(null, "tutors")).items.length, 0);
  assert.equal(
    await change("tutor", "answer", { ...answer, id: post.parent }),
    "unavailable",
  );
});
test("input validation, duplicate predictions, personal details and self-review", async () => {
  assert.equal(
    await change("admin", "ask", { ...ask, a: "Open", b: "open" }),
    "options",
  );
  assert.equal(
    await change("admin", "ask", { ...ask, subject: "override" }),
    "invalid",
  );
  for (const body of [
    "Contact me here on name@example.org",
    "My phone is 0300 1234567",
    "Visit https://example.org now",
  ]) {
    assert.equal(await change("admin", "ask", { ...ask, body }), "privacy");
  }
  assert.equal(await change("admin", "ask", ask), "submitted");
  const own = (await feed("admin", "mine")).items[0];
  assert.equal(await change("admin", "publish", own), "forbidden");
  assert.equal((await feed("admin", "review")).items.length, 0);
  assert.equal(await change("reviewer", "decline", own), "reviewed");
  assert.equal((await feed("admin", "mine")).items[0].state, "declined");
});
test("daily posting quotas and stable pagination", async () => {
  for (let i = 0; i < 12; i++) {
    const role = i < 6 ? "tutor" : "reviewer";
    await publish(role, {
      ...ask,
      style: "question",
      title: ask.title + " " + i,
      body: ask.body + " " + i,
    });
  }
  const page = await feed(null);
  assert.equal(page.items.length, 12);
  assert.equal(page.more, true);
  const next = await feed(null, "new", null, "", "", 2);
  assert.equal(next.items.length, 3);
  assert.equal(next.more, false);
  assert.equal(
    new Set([...page.items, ...next.items].map((p) => p.id)).size,
    15,
  );
  for (let i = 12; i < 15; i++)
    assert.equal(
      await change("reviewer", "ask", {
        ...ask,
        title: ask.title + i,
        body: ask.body + i,
      }),
      i < 14 ? "submitted" : "daily",
    );
});

test("the real RPC shape passes the same checks for a public thread, review and My posts", async () => {
  const { readFeed } = await import("../lib/questions/service.ts");
  const id = "17170000-0000-4000-8000-000000000001";
  for (const [actor, mode, thread] of [
    [null, "new"],
    [null, "discussion", id],
    ["learner", "mine"],
    ["admin", "review"],
    ["tutor", "tutors"],
  ]) {
    const data = await feed(actor, mode, thread);
    assert.equal(readFeed(data, { ...filters({}, mode), thread }), data);
  }
  const data = await feed(null);
  for (const extra of [
    { mine: true },
    { state: "pending" },
    { flags: ["Privacy"] },
    { pick: "a" },
    { date: "broken" },
  ]) {
    const page = { ...data, items: [{ ...data.items[0], ...extra }] };
    assert.equal(readFeed(page, filters({})), "offline");
  }
});
