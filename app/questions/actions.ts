"use server";
import { change } from "@/lib/questions/server";
export async function submitPost(
  kind: string,
  payload: Record<string, string>,
) {
  if (
    typeof kind !== "string" ||
    kind.length > 16 ||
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
    if (typeof val !== "string" || val.length > 4400) return "invalid";
    safe[key] = val.trim().normalize("NFC");
  }
  try {
    return await change(kind, safe);
  } catch {
    return "offline";
  }
}
