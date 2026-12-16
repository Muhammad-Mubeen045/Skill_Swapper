"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { lessonPath, lessons, type Lesson } from "@/lib/pip/lessons";
import { finish, completed } from "@/lib/pip/progress";
import { SaveRound } from "../lab/SaveRound";
import { Pip } from "./Pip";
import { Experiment } from "./Experiment";
import s from "./LessonRoom.module.css";

function PassPencil({ lesson, variant }: { lesson: Lesson; variant: number }) {
  const [selected, setSelected] = useState((variant + 1) % lesson.tests.length);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  async function copy() {
    const href = new URL(lessonPath(lesson, selected), window.location.origin)
      .href;
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
    } catch {
      setLink(href);
    }
  }
  return (
    <section className={s.pass}>
      <h3>Pass the pencil</h3>
      <p>
        Pick a final problem for a friend. Only the lesson and round travel with
        the link.
      </p>
      <div className={s.choices}>
        {lesson.tests.map((_, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === selected}
            onClick={() => {
              setSelected(i);
              setLink("");
              setCopied(false);
            }}
          >
            Round {i + 1}
          </button>
        ))}
      </div>
      <blockquote>{lesson.tests[selected].prompt}</blockquote>
      <div className={s.links}>
        <button type="button" onClick={copy}>
          {copied ? "Link copied" : "Copy challenge link"}
        </button>
        <a href={lessonPath(lesson, selected)}>Play on this device →</a>
      </div>
      {link && (
        <input
          aria-label="Challenge link"
          value={link}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <small>On localhost, use the link on this computer.</small>
    </section>
  );
}

export function LessonRoom({
  lesson,
  variant,
}: {
  lesson: Lesson;
  variant: number;
}) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(-1);
  const [hint, setHint] = useState(false);
  const [urdu, setUrdu] = useState(false);
  const [saved, setSaved] = useState(false);
  const [next, setNext] = useState("");
  const [words, setWords] = useState("");
  const submitted = useRef<number[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const test = lesson.tests[variant];
  const answers = [lesson.choices, lesson.reasons, test.answers][step];
  const right = [lesson.correct, lesson.reason, test.correct][step];
  const correct = choice === right;
  const complete = step === 2 && correct;
  const question = [lesson.mistake, lesson.why, test.prompt][step];
  const instruction = [
    lesson.task,
    "How would you explain it to Pip?",
    "Check Pip’s new example. What would you say?",
  ][step];
  const feedback =
    choice === -1
      ? ""
      : step === 0
        ? lesson.feedback[choice]
        : step === 1
          ? correct
            ? lesson.rule
            : "Try again. " + lesson.feedback[lesson.correct]
          : correct
            ? test.explain
            : "Try applying this rule. " + lesson.rule;
  function select(i: number) {
    submitted.current[step] = i;
    setChoice(i);
    if (step === 2 && i === right) {
      const ok = finish(lesson, variant);
      setSaved(ok);
      const index = lessons.findIndex((l) => l.id === lesson.id);
      const others = lessons.slice(index + 1).concat(lessons.slice(0, index));
      let suggestion = others[0];
      let round = 0;
      if (ok) {
        try {
          suggestion =
            others.find((l) => !completed(l).some(Boolean)) ??
            others.find((l) => completed(l).includes(false)) ??
            others[0];
          round = Math.max(0, completed(suggestion).indexOf(false));
        } catch {
          /* The game can continue without browser storage. */
        }
      }
      setNext(lessonPath(suggestion, round));
    }
  }
  function advance() {
    setChoice(-1);
    setStep(step + 1);
    setHint(false);
    title.current?.focus({ preventScroll: true });
    title.current?.closest("main")?.scrollIntoView({ block: "start" });
  }
  return (
    <main id="main-content" className={s.room}>
      <div className={s.frame}>
        <header className={s.heading}>
          <Link href={"/subjects/?subject=" + lesson.subject}>
            ← {lesson.subject}
          </Link>
          <span>
            {lesson.unit} · {lesson.level}
          </span>
        </header>
        <div className={s.desk}>
          <aside className={s.side}>
            <div className={s.face}>
              <Pip
                portrait
                mood={
                  correct ? "happy" : choice === -1 ? "curious" : "thinking"
                }
              />
            </div>
            <div className={s.speech} aria-live="polite">
              <strong>
                {complete
                  ? "Thanks, teacher!"
                  : correct
                    ? "Aha, I get it!"
                    : choice !== -1
                      ? "Can we try that again?"
                      : "Pip asks"}
              </strong>
              <p>{complete ? lesson.rule : question}</p>
            </div>
            <small>
              Round {variant + 1} of {lesson.tests.length}
            </small>
          </aside>
          <section className={s.board}>
            <div className={s.top}>
              <h1>{lesson.title}</h1>
              <span>
                {complete ? "Complete" : "Step " + (step + 1) + " of 3"}
              </span>
            </div>
            <div className={s.steps} aria-hidden="true">
              {["Show me", "Explain it", "Swap seats"].map((item, i) => (
                <span key={item} data-on={i <= step}>
                  {item}
                </span>
              ))}
            </div>
            <h2 tabIndex={-1} ref={title}>
              {complete ? "You taught Pip!" : instruction}
            </h2>
            {step === 0 && (
              <div className={s.model} aria-live="polite">
                <Experiment lesson={lesson} choice={choice} />
              </div>
            )}
            {step === 1 && (
              <details className={s.words}>
                <summary>Try your own words first</summary>
                <textarea
                  value={words}
                  onChange={(e) => setWords(e.target.value)}
                  maxLength={240}
                  rows={3}
                  placeholder="Imagine explaining this to a friend…"
                  aria-label="Practise your explanation"
                />
                <small>
                  Private practice. Your words stay on this page and aren’t
                  graded. Choose the closest idea below.
                </small>
              </details>
            )}
            {!complete && (
              <div
                className={step === 0 ? s.choices : s.list}
                role="group"
                aria-label={instruction}
              >
                {answers.map((answer, i) => (
                  <button
                    type="button"
                    key={step + "-" + i}
                    aria-pressed={i === choice}
                    data-result={choice === i ? (correct ? "yes" : "no") : ""}
                    onClick={() => select(i)}
                  >
                    {answer}
                  </button>
                ))}
              </div>
            )}
            <div role="status" className={s.feedback} data-good={correct}>
              {complete && <b>{test.prompt}</b>}
              {feedback}
            </div>
            {complete ? (
              <div className={s.end}>
                <small>
                  {saved
                    ? "Round complete. Progress saved in this browser."
                    : "Round complete. This browser couldn’t save progress."}
                </small>
                <SaveRound
                  steps={submitted.current}
                  lesson={lesson}
                  variant={variant}
                />
                {words.trim() && (
                  <details className={s.words}>
                    <summary>Compare your explanation</summary>
                    <p>{words}</p>
                    <b>{lesson.rule}</b>
                  </details>
                )}
                <div className={s.links}>
                  <Link href={next} className={s.primary}>
                    Next lesson →
                  </Link>
                  <Link href="/#teach">My progress</Link>
                </div>
                <PassPencil lesson={lesson} variant={variant} />
              </div>
            ) : (
              <>
                <div className={s.links}>
                  {correct ? (
                    <button className={s.primary} onClick={advance}>
                      {step === 0 ? "Explain why →" : "Swap seats →"}
                    </button>
                  ) : (
                    <button aria-expanded={hint} onClick={() => setHint(!hint)}>
                      {hint ? "Hide hint" : "I need a hint"}
                    </button>
                  )}
                  <Link
                    href={
                      "/request/?lesson=" +
                      lesson.id +
                      "&step=" +
                      (step + 1) +
                      "&challenge=" +
                      (variant + 1) +
                      "#lesson-draft"
                    }
                  >
                    Draft a tutor question →
                  </Link>
                </div>
                {choice !== -1 && !correct && (
                  <p>
                    <Link
                      className="text-link"
                      href={"/lab/match/?topic=" + lesson.id}
                    >
                      Explain it another way →
                    </Link>
                  </p>
                )}
                {hint && !correct && (
                  <div className={s.hint}>
                    <span lang={urdu ? "ur-Latn" : "en"}>
                      {urdu ? lesson.urdu : lesson.hint}
                    </span>
                    <button onClick={() => setUrdu(!urdu)}>
                      {urdu ? "English" : "Roman Urdu"}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
