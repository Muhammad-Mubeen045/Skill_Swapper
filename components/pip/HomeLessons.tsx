"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { lessons, lessonPath, type Lesson } from "@/lib/pip/lessons";
import { completed } from "@/lib/pip/progress";
import { SubjectMark } from "../SubjectMark";
import { Badge } from "../lab/Badges";
import { Pip } from "./Pip";
import s from "./HomeLessons.module.css";

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        transform={diagonal ? "rotate(-45 12 12)" : undefined}
        d="M3 12h17m-7-7 7 7-7 7"
      />
    </svg>
  );
}

export function HomeLessons({ children }: { children: React.ReactNode }) {
  const [done, setDone] = useState<Record<string, boolean[]>>({});
  const [available, setAvailable] = useState(true);
  const [filter, setFilter] = useState("All");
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
  const count = lessons.filter((l) => done[l.id]?.some(Boolean)).length;
  function next(l: Lesson) {
    return lessonPath(l, Math.max(0, done[l.id]?.indexOf(false) ?? 0));
  }
  const featured =
    lessons.find((l) => !done[l.id]?.some(Boolean)) ??
    lessons.find((l) => done[l.id]?.includes(false)) ??
    lessons[0];
  const visible = lessons.filter(
    (l) => filter === "All" || l.subject === filter,
  );
  return (
    <>
      <section className={s.hero}>
        <div className={s.wrap}>
          <div className={s.copy}>
            <p className={s.eyebrow}>
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 1v22M1 12h22M4 4l16 16M4 20 20 4"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
              </svg>{" "}
              {count ? "Welcome back" : "The learning community"}
            </p>
            <h1>
              Learn by
              <br />
              <em>
                asking{" "}
                <span>
                  why.
                  <svg aria-hidden="true" viewBox="0 0 160 24" fill="none">
                    <path
                      d="M4 19Q60 0 155 10Q88 10 46 20"
                      stroke="#ee7448"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </em>
            </h1>
            <p className={s.lede}>
              Ask students and tutors a question, test a theory, or teach Pip
              how to solve a problem.
            </p>
            <div className={s.actions}>
              <Link className={s.start} href="/questions/ask/">
                Ask a question
                <Arrow />
              </Link>
              <Link className={s.alt} href={next(featured)}>
                {count ? "Next lesson" : "Teach Pip"} <Arrow diagonal />
              </Link>
            </div>
            <p className={s.note}>
              Pip makes a mistake. Can you explain the fix?
            </p>
          </div>
          <Link
            className={s.scene}
            href={next(featured)}
            aria-label={"Teach Pip — " + featured.title}
          >
            <Pip />
            <span className={s.bubble}>
              {featured.id === "pizza"
                ? "Wait, isn’t ⅛ bigger than ¼?"
                : featured.title + "… Can you help me?"}
            </span>
          </Link>
        </div>
      </section>
      {children}
      <section id="how-it-works" aria-label="Ways to practise">
        <nav className={s.shortcuts} aria-label="Explore the learning lab">
          <Link href="/lab/match/">
            <Badge kind="match" />
            <div>
              <small>COMPARE</small>Try a teaching style
            </div>
            <Arrow diagonal />
          </Link>
          <Link href="/lab/exam/">
            <Badge kind="exam" />
            <div>
              <small>REVISE</small>Plan exam revision
            </div>
            <Arrow diagonal />
          </Link>
          <Link href="/lab/mission/">
            <Badge kind="mission" />
            <div>
              <small>COLLABORATE</small>Build a campus café
            </div>
            <Arrow diagonal />
          </Link>
        </nav>
      </section>
      <section
        id="teach"
        className={s.library}
        aria-labelledby="lessons-heading"
      >
        <div className={s.heading}>
          <h2 id="lessons-heading">
            Teach Pip<span>.</span>
          </h2>
          <div className={s.progress}>
            {available ? (
              <>
                <div aria-hidden="true">
                  {lessons.map((l) => (
                    <i key={l.id} data-filled={!!done[l.id]?.some(Boolean)} />
                  ))}
                </div>
                <span>
                  {count} of {lessons.length} taught on this device
                </span>
              </>
            ) : (
              "Progress won’t be saved in this browser."
            )}
          </div>
        </div>
        <div className={s.filters} role="group" aria-label="Lesson subject">
          {["All", ...new Set(lessons.map((l) => l.subject))].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
            >
              {f}
            </button>
          ))}
        </div>
        <div className={s.cards}>
          {visible.map((l) => {
            const n = done[l.id]?.filter(Boolean).length || 0;
            return (
              <Link
                className={s.card}
                key={l.id}
                data-subject={l.subject}
                href={next(l)}
              >
                <div>
                  <SubjectMark subject={l.subject} />
                  <span>{l.subject}</span>
                  <Arrow diagonal />
                </div>
                <h3>{l.title}</h3>
                <p>“{l.mistake}”</p>
                <footer>
                  {l.level}
                  <strong>
                    {n
                      ? n === l.tests.length
                        ? "All rounds taught"
                        : n + " / " + l.tests.length + " rounds"
                      : "Teach Pip →"}
                  </strong>
                </footer>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
