"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  lessons,
  findLesson,
  lessonPath,
  type Lesson,
} from "@/lib/pip/lessons";
import { path, examples } from "@/lib/lab/catalog";
import { OpenWork, Pick, Need, Join, useDesk } from "./shared";
import { SubjectMark } from "../SubjectMark";
import { Experiment } from "../pip/Experiment";
import s from "./lab.module.css";

export function Match() {
  const { topic } = useDesk();
  return (
    <>
      <Pick />
      <Choices key={topic} lesson={findLesson(topic)!} />
    </>
  );
}
function Choices({ lesson }: { lesson: Lesson }) {
  const { data } = useDesk();
  const shared = data.work.filter(
    (w) => w.kind === "lesson" && w.topic === lesson.id && !w.mine,
  );
  const [start, setStart] = useState(0);
  const [picked, setPicked] = useState(-1);
  const [mode, setMode] = useState(0);
  const [choice, setChoice] = useState(-1);
  const [fav, setFav] = useState("");
  const styles = ["Picture it", "Everyday example", "Roman Urdu"];

  const all = shared.map((w) => ({
    text: w.detail,
    name: w.alias,
    style: "Teacher lesson",
    work: w,
  }));
  const pool = [
    ...all,
    ...examples[lesson.id].map((text, i) => ({
      text,
      name: "Skill Swapper",
      style: styles[i],
      work: undefined,
    })),
  ];
  const visible = [0, 1, 2].map((i) => pool[(i + start) % pool.length]);
  const selected = visible[picked];
  const revealBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (picked !== -1) revealBox.current?.focus();
  }, [picked]);
  const mix = shared.map((w) => w.id).join(",");
  useEffect(() => {
    setPicked(-1);
    setStart(0);
  }, [mix]);
  useEffect(() => {
    try {
      const v = localStorage.getItem("ss-style");
      if (v && styles.includes(v)) setFav(v);
    } catch {}
  }, []);
  function reveal(i: number) {
    setPicked(i);
    const winner = visible[i];
    setChoice(-1);
    if (!winner.work) {
      setFav(winner.style);
      try {
        localStorage.setItem("ss-style", winner.style);
      } catch {}
    }
  }
  return (
    <>
      <div className={s.panel}>
        <span className={s.kicker}>Pip’s mix-up</span>
        <h2>{lesson.mistake}</h2>
        <p>
          {shared.length
            ? shared.length + " reviewed teacher entries and three examples."
            : "Choose the explanation that makes the most sense to you."}
        </p>
        <div className={s.three}>
          {visible.map((entry, i) => (
            <button
              key={i}
              className={s.blind}
              aria-pressed={picked === i}
              onClick={() => reveal(i)}
            >
              <b>{String.fromCharCode(65 + i)}</b>
              <span>{entry.text}</span>
              <strong>{picked === i ? "Your pick" : "This clicks →"}</strong>
            </button>
          ))}
        </div>
        {pool.length > 3 && (
          <button
            onClick={() => {
              setPicked(-1);
              setStart((start + 1) % pool.length);
            }}
          >
            Show another mix
          </button>
        )}
      </div>
      {selected && (
        <div ref={revealBox} tabIndex={-1} className={s.panel}>
          <span className={s.kicker}>
            {selected.work ? "Reviewed teacher" : "Lesson library"} ·{" "}
            {selected.style}
          </span>
          <h2>{selected.name}</h2>
          {selected.work ? (
            <>
              <h3>{selected.work.title}</h3>
              <p>{selected.work.prompt}</p>
              <OpenWork key={selected.work.id} work={selected.work} />
            </>
          ) : (
            <p>Prefer this approach? Try it on a new problem below.</p>
          )}
          <div className={s.row}>
            <Link href={lessonPath(lesson)} className={s.go}>
              Teach Pip →
            </Link>
            <Link
              className={s.text}
              href={"/request/?lesson=" + lesson.id + "&step=2#lesson-draft"}
            >
              Draft a tutor question
            </Link>
            <Link
              className={s.text}
              href={"/questions/ask/?subject=" + lesson.subject}
            >
              Ask the community
            </Link>
            <Need />
          </div>
        </div>
      )}
      <section className={s.panel}>
        <h2>Explain it another way</h2>
        {fav && <p>Your last choice · {fav}.</p>}
        <div className={s.row}>
          {["Basics", "Visual", "Everyday", "Roman Urdu", "Exam"].map(
            (v, i) => (
              <button
                key={v}
                aria-pressed={i === mode}
                onClick={() => setMode(i)}
              >
                {v}
              </button>
            ),
          )}
        </div>
        <div className={s.demo}>
          {mode === 0 ? (
            lesson.rule
          ) : mode === 1 ? (
            <>
              <Experiment lesson={lesson} choice={lesson.correct} />
              <p>{lesson.feedback[lesson.correct]}</p>
            </>
          ) : mode === 2 ? (
            examples[lesson.id][1]
          ) : mode === 3 ? (
            <span lang="ur-Latn">{examples[lesson.id][2]}</span>
          ) : (
            <>
              <h3>{lesson.tests[1].prompt}</h3>
              <div className={s.row}>
                {lesson.tests[1].answers.map((a, i) => (
                  <button
                    aria-pressed={choice === i}
                    key={i}
                    onClick={() => setChoice(i)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {choice >= 0 && (
                <p role="status">
                  {choice === lesson.tests[1].correct
                    ? "Correct. "
                    : "Take another look. "}
                  {lesson.tests[1].explain}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export function Passport({ done }: { done: string[] }) {
  const { data, busy, send, login } = useDesk();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <div className={s.passport}>
        <span className={s.kicker}>
          Skill Swapper / {data.account ? "Account" : "Device"} record
        </span>
        <h2>
          {done.length} of {lessons.length} topics taught
        </h2>
        <progress
          max={lessons.length}
          value={done.length}
          aria-label="Topics taught"
        />
        <div className={s.stamps}>
          {lessons.map((l) => (
            <Link
              href={lessonPath(l)}
              key={l.id}
              data-earned={done.includes(l.id)}
            >
              <SubjectMark subject={l.subject} />
              {l.title}
              <small>{done.includes(l.id) ? "Taught" : "Try it →"}</small>
            </Link>
          ))}
        </div>
        <p>
          Personal practice record. Reviewed contributions are listed
          separately.
        </p>
      </div>
      <div className={s.row}>
        <Link href="/#teach" className={s.go}>
          Teach another topic →
        </Link>
        {done.length > 0 && (
          <button className={s.print} onClick={() => window.print()}>
            Print record
          </button>
        )}
      </div>
      <Link href="/lab/mission/#toolkit" className={s.text}>
        Pip’s café tools ·{" "}
        {
          new Set(
            lessons.filter((l) => done.includes(l.id)).map((l) => l.subject),
          ).size
        }{" "}
        of {new Set(lessons.map((l) => l.subject)).size} unlocked →
      </Link>
      {login && (
        <>
          <section className={s.panel}>
            <span className={s.kicker}>Without hints</span>
            <h2>48-hour challenges</h2>
            {!data.account ? (
              <Join label="Sign in before teaching Pip to schedule a challenge" />
            ) : !data.progress.length ? (
              <p>
                Complete a lesson while signed in. Pip will bring back a
                different problem in two days.
              </p>
            ) : (
              data.progress.map((item) => {
                const l = findLesson(item.topic)!;
                const q = l.tests[item.round];
                return (
                  <div key={l.id} className={s.line}>
                    <h3>{l.title}</h3>
                    {item.passed ? (
                      <b>
                        Remembered · {item.tries}{" "}
                        {item.tries === 1 ? "attempt" : "attempts"}
                      </b>
                    ) : item.due > now ? (
                      <p>
                        {now
                          ? "Ready " + new Date(item.due).toLocaleString()
                          : "Checking time…"}
                      </p>
                    ) : (
                      <>
                        <p>{q.prompt}</p>
                        <div className={s.row}>
                          {q.answers.map((answer, i) => (
                            <button
                              key={i}
                              disabled={busy}
                              onClick={() =>
                                send({ op: "recall", topic: l.id, choice: i })
                              }
                            >
                              {answer}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </section>
          <section className={s.panel}>
            <h2>My contributions</h2>
            {data.privateWork.map((w) => (
              <div className={s.line} key={w.id}>
                <strong>{w.title}</strong> · {w.state}
              </div>
            ))}
            {!data.privateWork.length && (
              <p>
                Have a mistake you learned from?{" "}
                <Link className={s.text} href={path("museum")}>
                  Share it in the museum →
                </Link>
              </p>
            )}
          </section>
        </>
      )}
    </>
  );
}

export function Exam() {
  const { login } = useDesk();
  const [topics, setTopics] = useState(["partials", "references", "loops"]);
  const [minutes, setMinutes] = useState(30);
  const [stage, setStage] = useState<
    "setup" | "diagnostic" | "plan" | "mock" | "result"
  >("setup");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [weak, setWeak] = useState<string[]>([]);
  const [end, setEnd] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const list = topics.map((t) => findLesson(t)!);
  const round = stage === "diagnostic" ? 0 : 2;
  const missed = list.filter((l) => answers[l.id] !== l.tests[round].correct);
  const plan = [...list].sort(
    (a, b) => Number(weak.includes(b.id)) - Number(weak.includes(a.id)),
  );
  useEffect(() => {
    if (!end || stage !== "mock") return;
    function tick() {
      const sec = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(sec);
      if (!sec) setStage("result");
    }
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [end, stage]);
  function reset() {
    setStage("setup");
    setEnd(0);
    setAnswers({});
    setWeak([]);
  }
  const mock = Math.min(10, topics.length * 2);
  return (
    <div className={s.panel}>
      {stage === "setup" ? (
        <>
          <h2>What’s on the paper?</h2>
          <p>
            Pick up to four topics for a private practice session. Leave this
            tab open to keep your plan.
          </p>
          <div className={s.two}>
            {lessons.map((l) => (
              <button
                key={l.id}
                aria-pressed={topics.includes(l.id)}
                disabled={!topics.includes(l.id) && topics.length >= 4}
                onClick={() =>
                  setTopics(
                    topics.includes(l.id)
                      ? topics.filter((t) => t !== l.id)
                      : [...topics, l.id],
                  )
                }
              >
                {l.title}
              </button>
            ))}
          </div>
          <label>
            Study time
            <select
              value={minutes}
              onChange={(e) => setMinutes(+e.target.value)}
            >
              {[15, 30, 60, 90].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </select>
          </label>
          <button
            className={s.go}
            disabled={!list.length}
            onClick={() => setStage("diagnostic")}
          >
            Start diagnostic →
          </button>
        </>
      ) : stage === "plan" ? (
        <>
          <h2>
            {weak.length
              ? "Let’s tackle the gaps first."
              : "Ready for a harder round?"}
          </h2>
          <p>
            {minutes - mock} minutes of revision · {mock} minutes for the mock.
            Practice opens in a separate tab.
          </p>
          {plan.map((l, i) => (
            <div className={s.line} key={l.id}>
              <h3>
                {i + 1}. {l.title} ·{" "}
                {Math.floor((minutes - mock) / topics.length) +
                  (i < (minutes - mock) % topics.length ? 1 : 0)}{" "}
                min
              </h3>
              <p>
                {weak.includes(l.id) ? "Revisit" : "Refresh"} ·{" "}
                {l.tests[0].explain}
              </p>
              <Link
                className={s.text}
                href={path("match", l.id)}
                target="_blank"
                rel="noopener"
              >
                Review explanations →
              </Link>
            </div>
          ))}
          <button
            className={s.go}
            onClick={() => {
              setAnswers({});
              setRemaining(mock * 60);
              setEnd(Date.now() + mock * 60000);
              setStage("mock");
            }}
          >
            Start timed mock →
          </button>
        </>
      ) : stage === "result" ? (
        <>
          <h2>
            {list.length - missed.length}/{list.length} correct
          </h2>
          <p>
            Diagnostic score {list.length - weak.length}/{list.length}. These
            are different questions.
          </p>
          {list.map((l) => (
            <div className={s.line} key={l.id}>
              <strong>
                {missed.includes(l) ? "Review" : "Correct"} · {l.title}
              </strong>
              <p>{l.tests[2].explain}</p>
            </div>
          ))}
          <Link
            className={s.go}
            href={login ? path("rooms", missed[0]?.id) : "/questions/"}
          >
            {login ? "Find a practice room →" : "Browse questions →"}
          </Link>
        </>
      ) : (
        <>
          <h2>
            {stage === "mock"
              ? "Mock · " +
                Math.floor(remaining / 60) +
                ":" +
                String(remaining % 60).padStart(2, "0")
              : "Quick diagnostic"}
          </h2>
          {list.map((l) => (
            <div className={s.line} key={l.id}>
              <h3>{l.tests[round].prompt}</h3>
              <div className={s.row}>
                {l.tests[round].answers.map((a, i) => (
                  <button
                    key={i}
                    aria-pressed={answers[l.id] === i}
                    onClick={() => setAnswers({ ...answers, [l.id]: i })}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button
            className={s.go}
            disabled={Object.keys(answers).length !== list.length}
            onClick={() => {
              if (stage === "diagnostic") {
                setWeak(missed.map((l) => l.id));
                setStage("plan");
              } else setStage("result");
            }}
          >
            {stage === "diagnostic" ? "Build my plan" : "See results"}
          </button>
        </>
      )}
      {stage !== "setup" && (
        <button className={s.text} onClick={reset}>
          Start over
        </button>
      )}
    </div>
  );
}
