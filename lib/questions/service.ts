import type { Feed, Filter, Post } from "./types";

export type Failure = "offline" | "forbidden" | "setup" | "slow";
type Reply = { status: number; error: { code?: string } | null; data: unknown };

// Both database functions use POST. Only the read is safe to repeat after
// an ambiguous transport failure. Share one deadline across both attempts.
export async function requestBoard(
  method: "feed" | "change",
  request: (signal: AbortSignal) => PromiseLike<Reply>,
): Promise<unknown> {
  const signal = AbortSignal.timeout(10000);
  for (let attempt = 0; attempt < (method === "feed" ? 2 : 1); attempt++) {
    let result: Reply;
    try {
      result = await request(signal);
    } catch {
      result = { status: 0, error: {}, data: null };
    }
    const { status, data, error } = result;
    if (!error && status >= 200 && status < 300) return data;
    if (signal.aborted) break;
    if (
      error?.code === "42501" ||
      error?.code === "PGRST301" ||
      error?.code === "PGRST303"
    )
      return "forbidden";
    if (status === 429) return "slow";
    if (
      status === 404 ||
      ["PGRST202", "42883", "42P01", "3F000"].includes(error?.code ?? "")
    )
      return "setup";
    if (method !== "feed" || attempt || ![0, 502, 503, 504].includes(status))
      break;
    await new Promise((resolve) => setTimeout(resolve, 180));
  }
  return "offline";
}

const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const count = (x: unknown) =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
export const postId = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

function isPost(p: unknown, mode: Filter["mode"], signed: boolean): p is Post {
  return (
    object(p) &&
    typeof p.id === "string" &&
    postId.test(p.id) &&
    (p.parent === null ||
      (typeof p.parent === "string" && postId.test(p.parent))) &&
    ["title", "subject", "style", "body", "author", "a", "b"].every(
      (k) => typeof p[k] === "string",
    ) &&
    ["teacher", "mine", "voted", "reported", "chosen"].every(
      (k) => typeof p[k] === "boolean",
    ) &&
    typeof p.date === "string" &&
    Number.isFinite(Date.parse(p.date)) &&
    (p.question === null || typeof p.question === "string") &&
    count(p.answers) &&
    count(p.votes) &&
    (p.pick === null || (signed && (p.pick === "a" || p.pick === "b"))) &&
    (p.results === null ||
      (signed &&
        Array.isArray(p.results) &&
        p.results.length === 2 &&
        p.results.every(count))) &&
    (p.flags === null ||
      (mode === "review" &&
        Array.isArray(p.flags) &&
        p.flags.every((x) => typeof x === "string"))) &&
    (signed || (!p.mine && !p.voted && !p.reported)) &&
    (mode === "mine"
      ? p.mine === true &&
        ["pending", "published", "hidden", "declined"].includes(String(p.state))
      : p.state === "published" || (mode === "review" && p.state === "pending"))
  );
}

// Treat missing discussions as 404s, but never turn a bad gateway response
// into a missing post or render private results on a public feed.
export function readFeed(data: unknown, f: Filter): Feed | Failure {
  if (
    data === "offline" ||
    data === "setup" ||
    data === "slow" ||
    data === "forbidden"
  )
    return data;
  if (!object(data)) return "offline";
  if (f.mode === "discussion" && data.missing === true)
    return {
      missing: true,
      signed: false,
      reviewer: false,
      thread: null,
      items: [],
      more: false,
      history: null,
    };
  const { signed, reviewer, items, thread, more, history } = data;
  if (
    typeof signed !== "boolean" ||
    typeof reviewer !== "boolean" ||
    typeof more !== "boolean" ||
    (reviewer && !signed) ||
    (f.mode === "mine" && !signed) ||
    (f.mode === "review" && !reviewer) ||
    !Array.isArray(items) ||
    items.length > 12 ||
    !items.every(
      (p) =>
        isPost(p, f.mode, signed) &&
        (f.mode === "discussion"
          ? p.parent === f.thread
          : f.mode === "tutors"
            ? !!p.parent && p.teacher
            : f.mode === "mine" || f.mode === "review" || p.parent === null),
    ) ||
    (f.mode === "discussion"
      ? !isPost(thread, f.mode, signed) ||
        thread.id !== f.thread ||
        thread.parent !== null
      : thread !== null) ||
    (history !== null &&
      !(
        f.mode === "review" &&
        Array.isArray(history) &&
        history.every(
          (h) =>
            object(h) &&
            typeof h.decision === "string" &&
            typeof h.item === "string" &&
            typeof h.at_time === "string" &&
            Number.isFinite(Date.parse(h.at_time)),
        )
      ))
  )
    return "offline";
  return data as Feed;
}
