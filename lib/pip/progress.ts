import type { Lesson } from "./lessons";

// Only predefined IDs and completion flags. Never store answers or identity.
function key(lesson: Lesson, variant: number) {
  return "skill-swapper:pip:v1:" + lesson.id + ":" + variant;
}
export function completed(lesson: Lesson) {
  return lesson.tests.map(
    (_, i) => localStorage.getItem(key(lesson, i)) === "done",
  );
}
export function finish(lesson: Lesson, variant: number) {
  try {
    localStorage.setItem(key(lesson, variant), "done");
    return true;
  } catch {
    return false;
  }
}
