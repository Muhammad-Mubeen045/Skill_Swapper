import assert from "node:assert/strict";
import { test, afterEach, beforeEach } from "node:test";
import { LabStore, RuleError } from "../lib/lab/store.ts";
import { lessons } from "../lib/pip/lessons.ts";
import { examples } from "../lib/lab/catalog.ts";
const learner = {
  id: "learner-private",
  role: "learner",
  teacher: false,
  moderator: false,
};
const tutor = {
  id: "teacher-private",
  role: "tutor",
  teacher: true,
  moderator: false,
};
const admin = {
  id: "reviewer-private",
  role: "admin",
  teacher: false,
  moderator: true,
};
const sample = {
  op: "submit",
  kind: "lesson",
  topic: "pizza",
  title: "A shared meal",
  prompt: "How much is two fourths?",
  detail: "Fold the two quarters together and you will see half.",
  answer: "One half",
  other: "One third",
};
const now = 1800000000000,
  hour = 3600000;
let store;
beforeEach(() => {
  store = new LabStore(":memory:", lessons);
});
afterEach(() => store.db.close());
const act = (m, t, at = now) => store.act(m, t, at);
const view = (m, at = now) => store.snapshot(m, false, at);
function submit(member = tutor, task = sample) {
  act(member, task);
  return view(member).privateWork.find(
    (w) => w.state === "pending" && w.title === task.title,
  ).id;
}
function approve(id) {
  act(admin, { op: "publish", id });
}
function credits(m) {
  return view(m).account.credits;
}
test("all topics have three distinct explanation styles and a follow-up round", () => {
  for (const l of lessons) {
    assert.equal(new Set(examples[l.id]).size, 3);
    assert.equal(l.tests.length, 3);
  }
});
test("only approved teachers can publish lessons and host. Moderators cannot accept their own work", () => {
  for (const m of [learner, { ...tutor, teacher: false }, admin]) {
    assert.throws(() => act(m, { ...sample, teacher: true }), RuleError);
    assert.throws(() => act(m, { op: "host", topic: "pizza" }), RuleError);
  }
  const id = submit(admin, { ...sample, kind: "mistake" });
  assert.equal(view(admin).queue.length, 0);
  assert.throws(() => approve(id), RuleError);
  assert.throws(
    () => act(learner, { op: "publish", id, moderator: true }),
    RuleError,
  );
  assert.equal(view(null).work.length, 0);
});
test("approval, one-time transfer, random answer order and first-try accuracy", () => {
  const id = submit();
  assert.equal(view(learner).work.length, 0);
  assert.equal(view(learner).privateWork.length, 0);
  assert.equal(view(tutor).queue.length, 0);
  assert.throws(() => act(learner, { op: "open", id }), RuleError);
  approve(id);
  assert.throws(() => approve(id), RuleError);
  assert.throws(() => act(tutor, { op: "open", id }), RuleError);
  assert.equal(credits(tutor), 3);
  assert.throws(() => act(learner, { op: "solve", id, choice: 0 }), RuleError);
  const { options } = act(learner, { op: "open", id });
  assert.deepEqual(act(learner, { op: "open", id }).options, options);
  assert.equal(credits(learner), 1);
  assert.equal(credits(tutor), 4);
  act(learner, { op: "solve", id, choice: options.indexOf(sample.other) });
  assert.equal(
    act(learner, { op: "solve", id, choice: options.indexOf(sample.answer) })
      .explanation,
    sample.detail,
  );
  assert.equal(view(tutor).privateWork[0].learners, 1);
  assert.equal(view(tutor).privateWork[0].solved, -1);
  assert.equal(store.snapshot(tutor, true, now).privateWork[0].solved, 0);
  assert.equal(JSON.stringify(view(learner)).includes(tutor.id), false);
  assert.equal(view(learner).events.length, 0);
});
test("zero balance cannot open an extra challenge or mint credits", () => {
  for (let n = 0; n < 3; n++) {
    const id = submit(tutor, { ...sample, prompt: sample.prompt + " " + n });
    approve(id);
    if (n === 2)
      assert.throws(() => act(learner, { op: "open", id }), RuleError);
    else act(learner, { op: "open", id });
  }
  assert.equal(credits(learner), 0);
  assert.equal(credits(tutor), 7);
  assert.equal(view(learner).work.filter((w) => w.opened).length, 2);
});
test("museum answer stays private until solved. Reports are unique and hide the work immediately", () => {
  const id = submit(learner, { ...sample, kind: "mistake" });
  approve(id);
  assert.equal(view(null).work[0].detail, "");
  assert.equal(view(null).work[0].answer, undefined);
  const { options } = act(tutor, { op: "open", id });
  assert.equal(credits(tutor), 2);
  act(tutor, { op: "solve", id, choice: options.indexOf(sample.answer) });
  assert.equal(view(tutor).work[0].detail, sample.detail);
  assert.equal(store.snapshot(learner, true, now).privateWork[0].solved, 1);
  act(tutor, { op: "report", id });
  assert.equal(view(tutor).work.length, 0);
  assert.equal(view(admin).queue[0].flags, 1);
  assert.throws(() => act(tutor, { op: "report", id }), RuleError);
  assert.throws(() => act(tutor, { op: "open", id }), RuleError);
  act(admin, { op: "dismiss", id });
  assert.equal(view(tutor).work.length, 1);
  act(admin, { op: "hide", id });
  assert.equal(view(null).work.length, 0);
  assert.throws(() => act(tutor, { op: "open", id }), RuleError);
});
test("submission rules reject invalid or unsafe fields, repeated prompts and daily excess", () => {
  for (const detail of [
    "<b>Write this now</b>",
    "Use mail me@example.com",
    "Contact us 0300 1234567",
    "https://example.org/a",
    "bad",
    {},
    null,
  ]) {
    assert.throws(() => act(tutor, { ...sample, detail }), RuleError);
  }
  assert.throws(() => act(tutor, { ...sample, topic: "unknown" }), RuleError);
  submit();
  assert.throws(() => submit(), RuleError);
  for (let i = 0; i < 7; i++)
    act(tutor, { ...sample, prompt: sample.prompt + i });
  assert.throws(
    () => act(tutor, { ...sample, prompt: sample.prompt + "9" }),
    /eight/,
  );
});
test("a shared mission can accept only one proposal per role at a time", () => {
  const task = { ...sample, kind: "mission", part: 1 };
  const a = submit(learner, task),
    b = submit(tutor, task);
  approve(a);
  assert.throws(() => approve(b), RuleError);
  assert.equal(credits(tutor), 2);
  act(admin, { op: "decline", id: b });
  assert.equal(view(tutor).privateWork[0].state, "declined");
  assert.throws(() => submit(tutor, task), RuleError);
  assert.throws(() => submit(tutor, { ...task, part: 4 }), RuleError);
});
test("progress is per user. A different challenge opens after 48 hours and enforces retry time", () => {
  const l = lessons[0],
    due = now + 48 * hour;
  const finish = {
    op: "finish",
    topic: l.id,
    round: 0,
    steps: [l.correct, l.reason, l.tests[0].correct],
  };
  const recall = { op: "recall", topic: l.id, choice: 1 - l.tests[1].correct };
  assert.throws(
    () => act(learner, { ...finish, steps: [-1, -1, -1] }),
    RuleError,
  );
  act(learner, finish);
  act(learner, finish, now + hour);
  assert.equal(view(learner).progress[0].due, due);
  assert.equal(view(learner).progress[0].round, 1);
  assert.equal(view(tutor).progress.length, 0);
  assert.throws(() => act(learner, recall, due - 1), RuleError);
  act(learner, recall, due);
  assert.equal(view(learner).progress[0].passed, 0);
  assert.throws(() => act(learner, recall, due + hour - 1), RuleError);
  act(learner, { ...recall, choice: l.tests[2].correct }, due + hour);
  assert.equal(view(learner).progress[0].passed, 1);
  assert.throws(() => act(learner, recall, due + hour * 4), RuleError);
});
test("weekly topic counts deduplicate, require three people outside demo and expire", () => {
  const ask = { op: "need", topic: "loops" };
  act(learner, ask);
  act(learner, ask);
  assert.equal(store.snapshot(tutor, true, now).demand[0].n, 1);
  for (const id of ["second", "third"]) act({ ...learner, id }, ask);
  assert.equal(view(tutor).demand[0].n, 3);
  assert.equal(Object.getPrototypeOf(view(tutor).demand[0]), Object.prototype);
  assert.equal(view(learner).demand.length, 0);
  assert.equal(view(tutor, now + 168 * hour).demand.length, 0);
  act(learner, { ...ask, op: "withdraw" });
  assert.equal(view(tutor).demand.length, 0);
});
test("only room host advances. Seats, votes, privacy and expiry are enforced", () => {
  const host = { op: "host", topic: "pizza" };
  act(tutor, host);
  assert.throws(() => act(tutor, host), RuleError);
  const id = view(learner).rooms[0].id;
  const vote = { op: "vote", id, part: 0, choice: lessons[0].tests[0].correct };
  assert.throws(() => act(learner, vote), RuleError);
  assert.throws(() => act(tutor, { op: "join", id }), RuleError);
  act(learner, { op: "join", id });
  for (let i = 1; i < 12; i++)
    act({ ...learner, id: "other" + i }, { op: "join", id });
  assert.throws(() => act(admin, { op: "join", id }), /full/);
  act(learner, vote);
  assert.throws(() => act(learner, vote), RuleError);
  assert.equal(view(tutor).rooms[0].score, 1);
  assert.equal(view(tutor).rooms[0].choice, null);
  assert.equal(view(learner).rooms[0].score, 0);
  const next = { op: "advance", part: 0, id };
  assert.throws(() => act({ ...tutor, id: "other-teacher" }, next), RuleError);
  act(tutor, next);
  assert.throws(() => act(tutor, next), RuleError);
  assert.throws(() => act(learner, vote), RuleError);
  assert.equal(view(learner, now + hour / 2).rooms.length, 0);
  assert.throws(
    () => act(tutor, { ...next, part: 1 }, now + hour / 2),
    RuleError,
  );
});
test("failed actions count against the rate limit and leave other accounts unaffected", () => {
  for (let i = 0; i < 60; i++)
    assert.throws(() => act(learner, { op: "unknown" }), /Unknown/);
  const ask = { op: "need", topic: "loops" };
  assert.throws(() => act(learner, ask), /short break/);
  act(tutor, ask);
  act(learner, ask, now + 60000);
});
test("teacher sees group retention only after three returns and retries cannot inflate the result", () => {
  const id = submit();
  approve(id);
  const l = lessons[0];
  const finish = {
    op: "finish",
    topic: l.id,
    round: 0,
    steps: [l.correct, l.reason, l.tests[0].correct],
  };
  for (let i = 0; i < 3; i++) {
    const m = { ...learner, id: "member" + i };
    const { options } = act(m, { op: "open", id });
    act(m, { op: "solve", id, choice: options.indexOf(sample.answer) });
    act(m, finish);
    act(
      m,
      {
        op: "recall",
        topic: l.id,
        choice: i === 0 ? 1 - l.tests[1].correct : l.tests[1].correct,
      },
      now + 48 * hour,
    );
    if (i === 0)
      act(
        m,
        { op: "recall", topic: l.id, choice: l.tests[2].correct },
        now + 49 * hour,
      );
    const result = view(tutor).privateWork[0];
    assert.equal(result.remembered, i < 2 ? -1 : 2);
    assert.equal(result.returned, i < 2 ? -1 : 3);
    assert.equal(result.solved, i < 2 ? -1 : 3);
  }
});
