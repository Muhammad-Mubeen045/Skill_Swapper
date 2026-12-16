"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { lessons, lessonPath, type Lesson } from "@/lib/pip/lessons";
import { completed } from "@/lib/pip/progress";
import { subjectPath, subjects } from "@/lib/questions/types";
import { Diagram } from "./Diagram";
import s from "./Library.module.css";

type Name = Lesson["subject"];
const catalogue = subjects.filter((name): name is Name => name !== "Other");
const descriptions: Record<Name, string> = {
  Mathematics:
    "Compare parts of a whole or work through a function of two variables.",
  Programming: "Trace Python loops and follow C++ variables in memory.",
  Science: "Calculate motion and hear the difference between pitch and volume.",
  English: "Choose the right verb and make ownership clear in a sentence.",
  Business: "Work out how prices, costs and daily sales affect a small café.",
  Design: "Use spacing to show which parts of a layout belong together.",
};
function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function useProgress() {
  const [done, setDone] = useState<Record<string, boolean[]>>({});
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    function refresh() {
      try {
        setDone(Object.fromEntries(lessons.map((l) => [l.id, completed(l)])));
        setAvailable(true);
      } catch {
        setAvailable(false);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return { done, available };
}
export function SubjectLibrary({ subject }: { subject?: Name }) {
  const progress = useProgress();
  return <Library subject={subject} progress={progress} />;
}
export function Library({
  subject,
  home = false,
  progress,
}: {
  subject?: Name;
  home?: boolean;
  progress: ReturnType<typeof useProgress>;
}) {
  const { done, available } = progress;
  const [term, setTerm] = useState("");
  const [level, setLevel] = useState("");
  const query = term.trim().toLowerCase();
  const words = query.split(/\s+/);
  const matches = lessons.filter(
    (l) =>
      (!subject || l.subject === subject) &&
      (!level || l.level === level) &&
      words.every((word) =>
        [l.subject, l.unit, l.title, l.outcome, l.level]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
  const names = catalogue.filter((n) => matches.some((l) => l.subject === n));
  const Heading = home ? "h2" : "h1";
  const completedRounds = Object.values(done).flat().filter(Boolean).length;
  return (
    <section className={s.library} id="teach" aria-labelledby="subject-heading">
      {subject && (
        <Link className={s.back} href="/subjects/">
          ← All subjects
        </Link>
      )}
      <div className={s.header}>
        <div>
          {!home && <span className={s.overline}>Practice library</span>}
          <Heading id="subject-heading">
            {subject ?? (home ? "Browse by subject" : "Subjects")}
            <span>.</span>
          </Heading>
          <p>
            {subject
              ? descriptions[subject]
              : "Choose a topic, explain a mistake to Pip, then try a problem on your own."}
          </p>
        </div>
        {!subject && (
          <div className={s.filters}>
            <label>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 6 6" />
              </svg>
              <input
                type="search"
                aria-label="Search subjects and topics"
                placeholder="Search topics"
                maxLength={80}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              />
            </label>
            <select
              value={level}
              aria-label="Study level"
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="">All levels</option>
              {["School", "College", "University"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      {(query || level) && (
        <div className={s.results} role="status">
          {matches.length} {matches.length === 1 ? "lesson" : "lessons"} found
          <button
            onClick={() => {
              setTerm("");
              setLevel("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {!available && <p>Progress won’t be saved in this browser.</p>}
      {available && !subject && !!completedRounds && (
        <p className={s.resume}>
          {completedRounds} of {lessons.reduce((n, l) => n + l.tests.length, 0)}{" "}
          rounds completed on this device
        </p>
      )}
      <div className={subject ? s.focus : s.grid}>
        {names.map((name) => (
          <article key={name} className={s.card} data-subject={name}>
            {!subject ? (
              <Link className={s.cover} href={subjectPath("/subjects/", name)}>
                <span className={s.art}>
                  <Diagram subject={name} />
                </span>
                <h3>
                  {name}
                  <Arrow />
                </h3>
              </Link>
            ) : (
              <div className={s.art}>
                <Diagram subject={name} />
              </div>
            )}
            <div className={s.topics}>
              {matches
                .filter((l) => l.subject === name)
                .map((l) => {
                  const n = done[l.id]?.filter(Boolean).length ?? 0;
                  const finished = n === l.tests.length;
                  return (
                    <Link
                      key={l.id}
                      className={s.lesson}
                      href={lessonPath(
                        l,
                        Math.max(0, done[l.id]?.indexOf(false) ?? 0),
                      )}
                    >
                      <span className={s.info}>
                        <span className={s.meta}>
                          {l.level} <i /> {l.unit}
                        </span>
                        <strong>{l.title}</strong>
                        {(subject ||
                          query ||
                          level ||
                          lessons.filter((t) => t.subject === name).length ===
                            1) && (
                          <span className={s.outcome}>{l.outcome}</span>
                        )}
                        {n > 0 && (
                          <span className={s.status}>
                            {finished
                              ? "Completed"
                              : n +
                                " of " +
                                l.tests.length +
                                " rounds complete"}
                          </span>
                        )}
                      </span>
                      {subject ? (
                        <span className={s.action}>
                          {finished
                            ? "Review"
                            : n
                              ? "Continue"
                              : "Start lesson"}{" "}
                          <Arrow />
                        </span>
                      ) : (
                        <Arrow />
                      )}
                    </Link>
                  );
                })}
            </div>
            {subject && (
              <div className={s.discuss}>
                <h2>Community</h2>
                <Link href={subjectPath("/questions/", name)}>
                  View questions <Arrow />
                </Link>
                <Link href={subjectPath("/questions/ask/", name)}>
                  Ask a question <Arrow />
                </Link>
                <Link href={subjectPath("/explore/", name)}>
                  Tutor answers <Arrow />
                </Link>
              </div>
            )}
            {!subject && (
              <Link className={s.more} href={subjectPath("/questions/", name)}>
                View {name} questions <Arrow />
              </Link>
            )}
          </article>
        ))}
      </div>
      {!matches.length && (
        <div className={s.empty}>
          <h3>No lessons match those filters.</h3>
          <p>Try a shorter search, clear the level or ask the community.</p>
          <Link href="/questions/ask/">Ask a question →</Link>
        </div>
      )}
    </section>
  );
}
