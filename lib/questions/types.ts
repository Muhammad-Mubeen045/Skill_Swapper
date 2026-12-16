export const subjects = [
  "Mathematics",
  "Programming",
  "Science",
  "English",
  "Business",
  "Design",
  "Other",
] as const;
export type Subject = (typeof subjects)[number];
export function subjectName(value: unknown) {
  return typeof value === "string"
    ? subjects.find((s) => s.toLowerCase() === value.trim().toLowerCase())
    : undefined;
}
export function subjectPath(path: string, subject: unknown) {
  const name = subjectName(subject);
  return name ? path + "?subject=" + encodeURIComponent(name) : path;
}
export const sorts = {
  new: "Latest",
  popular: "Top",
  open: "Unanswered",
  challenges: "Challenges",
  mine: "My posts",
};
export type Mode = keyof typeof sorts | "discussion" | "review" | "tutors";
export type Post = {
  id: string;
  parent: string | null;
  subject: string;
  title: string;
  body: string;
  author: string;
  date: string;
  style:
    "question" | "challenge" | "explanation" | "experiment" | "counterexample";
  a: string;
  b: string;
  state: "published" | "pending" | "declined" | "hidden";
  mine: boolean;
  teacher: boolean;
  answers: number;
  votes: number;
  voted: boolean;
  chosen: boolean;
  reported: boolean;
  flags: string[] | null;
  pick: "a" | "b" | null;
  results: [number, number] | null;
  question: string | null;
};
export type Feed = {
  items: Post[];
  signed: boolean;
  reviewer: boolean;
  thread: Post | null;
  more: boolean;
  missing?: boolean;
  history: { decision: string; item: string; at_time: string }[] | null;
};
export type Filter = {
  mode: Mode;
  thread?: string;
  term: string;
  discipline: string;
  page: number;
};
export type Params = Record<string, string | string[] | undefined>;
export function filters(params: Params, mode?: Mode): Filter {
  const value = (key: string) =>
    typeof params[key] === "string" ? params[key].trim() : "";
  const requested = value("sort");
  return {
    mode:
      mode ??
      (Object.hasOwn(sorts, requested)
        ? (requested as keyof typeof sorts)
        : "new"),
    term: value("q").slice(0, 100),
    discipline: subjectName(value("subject")) ?? "",
    page: /^[1-9]\d{0,3}$/.test(value("page")) ? +value("page") : 1,
  };
}
export function link(f: Filter) {
  const params = new URLSearchParams();
  if (Object.hasOwn(sorts, f.mode) && f.mode !== "new")
    params.set("sort", f.mode);
  if (f.term) params.set("q", f.term);
  if (f.discipline) params.set("subject", f.discipline);
  if (f.page > 1) params.set("page", String(f.page));
  const route =
    f.mode === "tutors"
      ? "/explore/"
      : f.mode === "review"
        ? "/takeoveradmin/questions/"
        : f.thread
          ? "/questions/" + f.thread + "/"
          : "/questions/";
  return route + (params.size ? "?" + params : "");
}
