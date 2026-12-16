"use server";
import { change } from "@/lib/questions/server";
import { postId } from "@/lib/questions/service";
import { subjectName } from "@/lib/questions/types";

const actions = [
  "ask",
  "answer",
  "predict",
  "vote",
  "unvote",
  "accept",
  "unaccept",
  "report",
  "withdraw",
  "publish",
  "decline",
  "hide",
  "dismiss",
];
export async function submitPost(
  kind: string,
  payload: Record<string, string>,
) {
  if (
    typeof kind !== "string" ||
    !actions.includes(kind) ||
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  )
    return "invalid";
  const safe: Record<string, string> = {};
  for (const key of [
    "id",
    "title",
    "body",
    "style",
    "subject",
    "a",
    "b",
    "pick",
    "reason",
  ]) {
    const val = payload[key];
    if (val === undefined) continue;
    if (typeof val !== "string" || val.length > 4400 || val.includes("\0"))
      return "invalid";
    safe[key] = val.trim().normalize("NFC");
  }
  if (kind !== "ask" && !postId.test(safe.id ?? "")) return "invalid";
  if (kind === "ask") {
    const name = subjectName(safe.subject);
    if (!name || !["question", "challenge"].includes(safe.style))
      return "invalid";
    safe.subject = name;
    const length = [...(safe.title ?? "")].length;
    if (length < 12 || length > 150) return "title";
  }
  if (
    kind === "answer" &&
    !["explanation", "counterexample", "experiment"].includes(safe.style)
  )
    return "invalid";
  if (kind === "ask" || kind === "answer") {
    const length = [...(safe.body ?? "")].length;
    if (
      length < 15 ||
      length > 2200 ||
      [...safe.body.replace(/\s/g, "")].length < 10
    )
      return "body";
  }
  try {
    return await change(kind, safe);
  } catch {
    return "offline";
  }
}
