"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { findLesson, lessonPath } from "@/lib/pip/lessons";
import { parts, path } from "@/lib/lab/catalog";
import { Pick, useDesk, Need, OpenWork, Flag, Join } from "./shared";
import s from "./lab.module.css";

function Editor({
  kind,
  part,
}: {
  kind: "mission" | "lesson" | "mistake";
  part?: number;
}) {
  const { data, send, busy, topic } = useDesk();
  const [values, setValues] = useState<Record<string, string>>({});
  const [preview, show] = useState(false);
  const [answer, setAnswer] = useState(-1);
  const [submitted, setSubmitted] = useState(false);
  if (!data.account) return <Join />;
  const mission = kind === "mission",
    teacher = kind === "lesson";
  if (submitted)
    return (
      <div className={s.answer} role="status">
        Your work is awaiting review.{" "}
        <Link className={s.text} href={path("passport")}>
          Track status →
        </Link>
      </div>
    );
  const fields: [string, string, number, number][] = [
    ["title", mission ? "Name your idea" : "Title", 4, 64],
    [
      "prompt",
      mission
        ? "What would you build?"
        : teacher
          ? "Check question"
          : "Write a believable mistake as a question",
      10,
      260,
    ],
    [
      "detail",
      mission
        ? "Show your working"
        : teacher
          ? "Explain the idea in your own words"
          : "Explain where the mistake happens",
      15,
      600,
    ],
  ];
  if (!mission)
    fields.push(
      ["answer", "Correct answer", 1, 95],
      ["other", "Plausible wrong answer", 1, 95],
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!preview) {
          show(true);
          return;
        }
        const result = await send({
          op: "submit",
          kind,
          topic,
          part,
          title: values.title,
          prompt: values.prompt,
          detail: values.detail,
          answer: values.answer,
          other: values.other,
        });
        if (result.ok) setSubmitted(true);
      }}
    >
      <p>
        Use original work. Leave out names, contact details and links. A
        reviewer must approve it before others can see it. Approved work earns
        one learning credit.
      </p>
      {!preview ? (
        fields.map(([key, label, min, max]) => (
          <label key={key}>
            {label}
            <textarea
              required
              rows={max > 200 ? 3 : 1}
              minLength={min}
              maxLength={max}
              value={values[key] ?? ""}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
            />
          </label>
        ))
      ) : (
        <div className={s.demo}>
          <small>PREVIEW</small>
          <h3>{values.title}</h3>
          {teacher && <p>{values.detail}</p>}
          <p>{values.prompt}</p>
          {mission ? (
            <p>{values.detail}</p>
          ) : (
            <>
              <div className={s.row}>
                {[values.other, values.answer].map((a, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={answer === i}
                    onClick={() => setAnswer(i)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {answer !== -1 && (
                <p>
                  {answer ? "Correct. " : "Try again. "}
                  {values.detail}
                </p>
              )}
            </>
          )}
        </div>
      )}
      <div className={s.row}>
        {preview && (
          <button
            type="button"
            onClick={() => {
              show(false);
              setAnswer(-1);
            }}
          >
            Edit
          </button>
        )}
        <button type="submit" disabled={busy} className={s.go}>
          {preview ? "Send for review" : "Preview →"}
        </button>
      </div>
    </form>
  );
}

export function Museum() {
  const { data, topic } = useDesk();
  const lesson = findLesson(topic)!;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pick />
      <section className={s.panel}>
        <span className={s.kicker}>From Pip’s notebook</span>
        <h2>{lesson.mistake}</h2>
        <div className={s.row}>
          <Link className={s.go} href={lessonPath(lesson)}>
            Show Pip the fix →
          </Link>
          <button onClick={() => setOpen(!open)}>
            {open ? "Hide rule" : "Reveal the rule"}
          </button>
        </div>
        {open && <p>{lesson.rule}</p>}
      </section>
      {data.work
        .filter((w) => w.kind === "mistake" && w.topic === topic)
        .map((w) => (
          <article key={w.id} className={s.panel}>
            <span className={s.kicker}>Reviewed · {w.alias}</span>
            <h2>{w.title}</h2>
            <p>{w.prompt}</p>
            <OpenWork work={w} />
          </article>
        ))}
      <section className={s.panel}>
        <h2>Leave a mistake for someone else</h2>
        <Editor key={topic} kind="mistake" />
      </section>
    </>
  );
}

export function Mission() {
  const { data } = useDesk();
  const work = data.work.filter((w) => w.kind === "mission");
  const [part, setPart] = useState(0);
  return (
    <>
      <div className={s.cafe}>
        <svg
          viewBox="0 0 250 180"
          width="205"
          aria-hidden="true"
          fill="#fffaf2"
          stroke="#162330"
          strokeWidth="4"
          strokeLinejoin="round"
        >
          <path d="M32 49h186v117H32z" />
          <path fill="#ffd36d" d="M50 91h84v52H50z" />
          <path fill="#98d9b1" d="M152 89h47v77h-47z" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              fill={i % 2 ? "#fffaf2" : "#ff855f"}
              transform={"translate(" + (i * 36 + 17) + ",0)"}
              d="M0 50 12 16h36L36 50v7a18 18 0 0 1-36 0Z"
            />
          ))}
          <path
            d="M20 166h211M71 120h34v5a17 13 0 0 1-34 0Zm34 2q20-5 2 10M80 114l4-9m7 9 4-9"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <span className={s.kicker}>
            First mission · {work.length} / 4 parts finished
          </span>
          <h2>Opening day at Chai &amp; Co.</h2>
          <p>
            Students want an affordable café near campus. Choose one role.
            Reviewed contributions become a shared plan.
          </p>
          <Link className={s.text} href="#toolkit">
            Try Pip’s café tools ↓
          </Link>
          {work.length === 4 && (
            <button className={s.print} onClick={() => window.print()}>
              Print plan
            </button>
          )}
        </div>
      </div>
      <div className={s.two}>
        {parts.map((p, i) => {
          const submitted = work.find((w) => w.part === i);
          return (
            <section key={p.name} className={s.panel}>
              <span className={s.kicker}>Role 0{i + 1}</span>
              <h2>{p.name}</h2>
              {submitted ? (
                <>
                  <small>{submitted.alias} · Reviewed</small>
                  <h3>{submitted.title}</h3>
                  <p>{submitted.prompt}</p>
                  <p>{submitted.detail}</p>
                  <Flag work={submitted} />
                </>
              ) : (
                <>
                  <p>{p.brief}</p>
                  <button aria-pressed={part === i} onClick={() => setPart(i)}>
                    {part === i ? "Selected" : "Choose this role"}
                  </button>
                </>
              )}
            </section>
          );
        })}
      </div>
      {!work.some((w) => w.part === part) && (
        <section className={s.panel}>
          <h2>Your {parts[part].name.toLowerCase()} proposal</h2>
          <p>{parts[part].brief}</p>
          <Editor kind="mission" part={part} key={part} />
        </section>
      )}
    </>
  );
}

export function Rooms() {
  const { data, topic, send, busy } = useDesk();
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden && !busy) router.refresh();
    }, 6000);
    return () => clearInterval(timer);
  }, [busy, router]);
  return (
    <>
      <section className={s.panel}>
        <h2>Choose a topic</h2>
        <Pick />
        <p>
          Requests count for seven days. Tutors see totals only. Rooms last 30
          minutes and hold 12 learners. Your name and email stay private.
        </p>
        <div className={s.row}>
          <Need />
          {data.account?.teacher && (
            <button
              disabled={busy}
              className={s.go}
              onClick={() => send({ op: "host", topic })}
            >
              Open practice room
            </button>
          )}
        </div>
      </section>
      <div className={s.between}>
        <h2>Live now · {data.rooms.length}</h2>
        <small>Updates every 6 seconds</small>
      </div>
      {!data.rooms.length && (
        <div className={s.panel}>
          <h3>No rooms open right now.</h3>
          <p>Practise independently while you wait for a teacher.</p>
          <Link className={s.text} href={path("exam")}>
            Start an exam session →
          </Link>
        </div>
      )}
      {data.rooms.map((room) => {
        const l = findLesson(room.topic)!;
        const question = l.tests[room.phase];
        const command = { id: room.id, part: room.phase };
        return (
          <section key={room.id} className={s.panel}>
            <span className={s.kicker}>
              {room.seats}/12 seats · Round {room.phase + 1} of 3
            </span>
            <h2>{l.title}</h2>
            {room.host || room.joined ? (
              <>
                <h3>{question.prompt}</h3>
                {room.host ? (
                  <>
                    <p>
                      {room.score} correct · {room.votes}{" "}
                      {room.votes === 1 ? "response" : "responses"} ·{" "}
                      {room.seats} joined
                    </p>
                    <progress
                      max={room.seats || 1}
                      value={room.votes}
                      aria-label="Responses"
                    />
                    <p>Answer guide · {question.explain}</p>
                    <div className={s.row}>
                      <button
                        disabled={busy}
                        className={s.go}
                        onClick={() => send({ ...command, op: "advance" })}
                      >
                        {room.phase === 2 ? "Finish room" : "Next question →"}
                      </button>
                      {room.phase !== 2 && (
                        <button
                          disabled={busy}
                          onClick={() => send({ ...command, op: "end" })}
                        >
                          Close room
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className={s.row}>
                      {question.answers.map((a, i) => (
                        <button
                          disabled={busy || room.choice !== null}
                          key={i}
                          aria-pressed={room.choice === i}
                          onClick={() =>
                            send({ ...command, op: "vote", choice: i })
                          }
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                    {room.choice !== null && (
                      <p className={s.answer}>
                        {room.choice === question.correct
                          ? "Correct. "
                          : "Review this one. "}
                        {question.explain} Wait for the teacher’s next round.
                      </p>
                    )}
                  </>
                )}
              </>
            ) : data.account ? (
              <button
                className={s.go}
                disabled={busy || room.seats >= 12}
                onClick={() => send({ ...command, op: "join" })}
              >
                Join practice
              </button>
            ) : (
              <Join label="Sign in to join" />
            )}
          </section>
        );
      })}
    </>
  );
}

export function Studio() {
  const { data, topic, setTopic } = useDesk();
  if (!data.account?.teacher)
    return (
      <section className={s.panel}>
        <h2>Make your first lesson</h2>
        <p>
          Approved tutors can teach through short explanations, run group
          practice and see how often learners solve their check questions on the
          first try.
        </p>
        <p>Explore different ways to explain a topic.</p>
        <div className={s.row}>
          <Link className={s.go} href={path("match")}>
            Compare explanations
          </Link>
          {data.account ? (
            <Link className={s.text} href={data.demo ? "/pilot/" : "/account/"}>
              {data.demo
                ? "Switch to the tutor account"
                : "View account and application"}
            </Link>
          ) : (
            <Join label="Sign in as a tutor" />
          )}
        </div>
      </section>
    );
  return (
    <>
      <section className={s.panel}>
        <span className={s.kicker}>Last 7 days</span>
        <h2>Where learners need help</h2>
        <p>
          {data.demo
            ? "Local demo shows even one request."
            : "Counts appear after three learners request the same topic."}{" "}
          Select a topic to create a lesson.
        </p>
        {data.demand.map((item) => (
          <button
            className={s.bar}
            aria-pressed={topic === item.topic}
            key={item.topic}
            onClick={() => setTopic(item.topic)}
          >
            {findLesson(item.topic)?.title}
            <progress value={item.n} max={data.demand[0].n} />
            {item.n}
          </button>
        ))}
        {!data.demand.length && (
          <p>No topics have reached the threshold yet.</p>
        )}
        <Link className={s.text} href={path("rooms", topic)}>
          Run live practice →
        </Link>
      </section>
      <section className={s.panel}>
        <h2>Build a lesson</h2>
        <p>
          Teach one idea. Leave out your name so learners can choose by
          explanation. Reading is free. A learner who opens your extra practice
          transfers one credit to you.
        </p>
        <Pick />
        <Editor key={topic} kind="lesson" />
      </section>
      <section className={s.panel}>
        <h2>Teaching impact</h2>
        <p>
          See first answers from people who opened your practice. The 48-hour
          measure follows learners who solved your lesson first, then taught Pip
          that topic and came back. It counts only their first return answer.
        </p>
        {!data.demo && (
          <small>
            Results appear for groups of at least three. Identities stay
            private.
          </small>
        )}
        {data.privateWork.length === 0 && (
          <p>Your first reviewed contribution will appear here.</p>
        )}
        {data.privateWork.map((w) => (
          <div className={s.line} key={w.id}>
            <h3>
              {w.title} · {w.state}
            </h3>
            {w.kind !== "mission" && (
              <>
                {w.solved < 0 ? (
                  <small>Waiting for three practice opens.</small>
                ) : (
                  <>
                    <progress
                      aria-label="First-try solves"
                      max={w.learners || 1}
                      value={w.solved}
                    />
                    <small>
                      {w.solved} correct on first try · {w.learners}{" "}
                      {w.learners === 1 ? "open" : "opens"}
                    </small>
                  </>
                )}
                {w.kind === "lesson" &&
                  (w.returned < 0 ? (
                    <small>Waiting for three return answers.</small>
                  ) : (
                    <>
                      <progress
                        aria-label="Correct after 48 hours"
                        max={w.returned || 1}
                        value={w.remembered}
                      />
                      <small>
                        {w.remembered} remembered · {w.returned} returned after
                        48 hours
                      </small>
                    </>
                  ))}
              </>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
export function Review() {
  const { data, busy, send } = useDesk();
  return (
    <>
      <div className={s.row}>
        <Link className={s.text} href="/takeoveradmin/">
          ← Back to admin
        </Link>
      </div>
      <p>
        Check for personal information, unsafe directions, misleading claims and
        duplicate work. Published entries can be hidden later.
      </p>
      {data.queue.length === 0 && <p>Nothing to review yet.</p>}
      {data.queue.map((w) => (
        <section key={w.id} className={s.panel}>
          <span className={s.kicker}>
            {w.kind} ·{" "}
            {w.part >= 0 ? parts[w.part].name : findLesson(w.topic)?.title} ·{" "}
            {w.state} · {w.flags} {w.flags === 1 ? "flag" : "flags"}
          </span>
          <h2>{w.title}</h2>
          <p>{w.prompt}</p>
          <p>{w.detail}</p>
          {w.answer && (
            <p>
              Answer · {w.answer} / Distractor · {w.other}
            </p>
          )}
          <div className={s.row}>
            {w.state === "pending" ? (
              <>
                <button
                  className={s.go}
                  disabled={busy}
                  onClick={() => send({ op: "publish", id: w.id })}
                >
                  Approve and publish
                </button>
                <button
                  disabled={busy}
                  onClick={() => send({ op: "decline", id: w.id })}
                >
                  Decline
                </button>
              </>
            ) : (
              <>
                <button
                  disabled={busy}
                  onClick={() => send({ op: "hide", id: w.id })}
                >
                  Hide from everyone
                </button>
                {!!w.flags && (
                  <button
                    disabled={busy}
                    onClick={() => send({ op: "dismiss", id: w.id })}
                  >
                    Dismiss reports
                  </button>
                )}
              </>
            )}
          </div>
          <small>Reference {w.id.slice(0, 8)}</small>
        </section>
      ))}
      <section className={s.panel}>
        <h2>Recent decisions and activity</h2>
        {data.events.map((e, i) => (
          <p key={i}>
            {new Date(e.at).toISOString().slice(0, 16).replace("T", " ")} UTC ·{" "}
            {e.event} · {e.item.slice(0, 8)}
          </p>
        ))}
      </section>
    </>
  );
}
