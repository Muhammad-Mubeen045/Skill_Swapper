"use client";
import Link from "next/link";
import { lessons, lessonPath, type Lesson } from "@/lib/pip/lessons";
import { Library, useProgress } from "../subjects/Library";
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
  const progress = useProgress();
  const { done } = progress;
  const count = lessons.filter((l) => done[l.id]?.some(Boolean)).length;
  function next(l: Lesson) {
    return lessonPath(l, Math.max(0, done[l.id]?.indexOf(false) ?? 0));
  }
  const featured =
    lessons.find((l) => !done[l.id]?.some(Boolean)) ??
    lessons.find((l) => done[l.id]?.includes(false)) ??
    lessons[0];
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
              <Link className={s.alt} href={count ? next(featured) : "#teach"}>
                {count ? "Next lesson" : "Browse subjects"} <Arrow diagonal />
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
      <Library home progress={progress} />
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
    </>
  );
}
