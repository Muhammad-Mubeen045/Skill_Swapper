import assert from "node:assert/strict";
import { examples } from "../lib/lab/catalog.ts";
import { subjects } from "../lib/questions/types.ts";
import { test } from "node:test";
import {
  lessons,
  findLesson,
  lessonPath,
  variantIndex,
} from "../lib/pip/lessons.ts";
import { completed, finish } from "../lib/pip/progress.ts";

test("every lesson has a unique route, three distinct rounds and feedback for every experiment", () => {
  const paths = new Set();
  for (const lesson of lessons) {
    assert.equal(findLesson(lesson.id), lesson);
    assert.match(lesson.id, /^[a-z]+$/);
    assert.equal(lesson.tests.length, 3);
    assert.equal(new Set(lesson.tests.map((t) => t.prompt)).size, 3);
    assert.equal(lesson.choices.length, lesson.feedback.length);
    assert.ok(
      lesson.choices[lesson.correct] &&
        lesson.reasons[lesson.reason] &&
        lesson.urdu &&
        lesson.hint,
    );
    lesson.tests.forEach((t, i) => {
      assert.ok(t.answers[t.correct] && t.explain);
      const path = lessonPath(lesson, i);
      assert.ok(!paths.has(path));
      paths.add(path);
      assert.equal(
        variantIndex(
          lesson,
          new URL(path, "http://localhost").searchParams.get("challenge"),
        ),
        i,
      );
    });
  }
  assert.equal(paths.size, lessons.length * 3);
  assert.deepEqual(
    new Set(lessons.map((l) => l.subject)),
    new Set(subjects.filter((name) => name !== "Other")),
  );
  for (const lesson of lessons) {
    assert.ok(lesson.outcome && lesson.unit);
    assert.equal(examples[lesson.id].length, 3);
  }
});

test("unknown topics and malformed challenges cannot inject draft content", () => {
  assert.equal(findLesson("unlisted"), undefined);
  for (const input of ["0", "-1", "01", "4", null, ["2", "3"], "2oops"])
    assert.equal(variantIndex(lessons[0], input), 0);
});

test("completion is per lesson and round, idempotent, and optional", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map();
  try {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (k) => values.get(k),
        setItem: (k, v) => values.set(k, v),
      },
    });
    assert.equal(finish(lessons[0], 1), true);
    assert.equal(finish(lessons[0], 1), true);
    assert.equal(values.size, 1);
    assert.deepEqual(completed(lessons[0]), [false, true, false]);
    assert.deepEqual(completed(lessons[1]), [false, false, false]);
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("storage blocked");
      },
    });
    assert.equal(finish(lessons[1], 0), false);
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  }
});
