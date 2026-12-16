"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { submitPost } from "@/app/questions/actions";
import { SubjectMark } from "../SubjectMark";
import { subjectName, subjects, type Post } from "@/lib/questions/types";
import s from "./board.module.css";

const messages: Record<string, string> = {
  submitted: "Sent for review. You can follow its status in My posts.",
  reported: "Thanks. A moderator will review this post.",
  reviewed: "Decision saved.",
  withdrawn: "Post withdrawn.",
  slow: "Too many actions. Try again in a minute.",
  daily: "Daily posting limit reached. Please try again tomorrow.",
  privacy:
    "Remove email addresses, phone numbers and web links before posting.",
  duplicate: "You’ve already submitted this. Check My posts.",
  forbidden: "Sign in with a verified account to continue.",
  unavailable:
    "This post has changed. Reload the page to see what’s available.",
  options: "Give two different predictions, up to 80 characters each.",
  already: "You’ve already done that.",
  invalid: "Check the fields and include enough detail to explain your idea.",
  setup: "The question board needs to be configured. Your text is still here.",
  title:
    "Use 12 to 150 characters for the question, excluding spaces at the ends.",
  body: "Write at least 15 characters, including 10 characters other than spaces.",
  offline:
    "We couldn’t confirm this action. Check My posts before submitting again.",
};

export function Retry() {
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <button
      className={s.primary}
      type="button"
      disabled={busy}
      onClick={() => start(() => router.refresh())}
    >
      {busy ? "Loading…" : "Try again"}
    </button>
  );
}

function useChange() {
  const sending = useRef(false);
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  function send(
    kind: string,
    payload: Record<string, string>,
    done?: () => void,
  ) {
    if (pending || sending.current) return;
    sending.current = true;
    setStatus("");
    setMessage("");
    start(async () => {
      try {
        const result = await submitPost(kind, payload);
        setStatus(result);
        if (
          [
            "submitted",
            "withdrawn",
            "reported",
            "updated",
            "reviewed",
          ].includes(result)
        ) {
          done?.();
          if (result !== "submitted") router.refresh();
        }
        setMessage(
          messages[result] ?? (result === "updated" ? "" : messages.offline),
        );
      } catch {
        setStatus("offline");
        setMessage(messages.offline);
      } finally {
        sending.current = false;
      }
    });
  }
  return { pending, send, message, status };
}

export function Vote({ post, login }: { post: Post; login: string | null }) {
  const { pending, send, message } = useChange();
  const label = post.parent ? "Helpful" : "Worth exploring";
  const inside = (
    <>
      <svg
        viewBox="0 0 20 20"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.8"
        width="17"
        aria-hidden="true"
      >
        <path d="m3 10 7-7 7 7M10 3v14" />
      </svg>
      {post.votes}
      <span>{label}</span>
    </>
  );
  return (
    <div className={s.vote}>
      {login ? (
        <Link href={login} title={"Sign in to vote"}>
          {inside}
        </Link>
      ) : (
        <button
          disabled={post.mine || pending}
          aria-pressed={post.voted}
          title={
            post.mine
              ? "You wrote this post"
              : post.voted
                ? "Remove vote"
                : label
          }
          onClick={() => send(post.voted ? "unvote" : "vote", { id: post.id })}
        >
          {inside}
        </button>
      )}
      {message && <small role="status">{message}</small>}
    </div>
  );
}

export function Share({ id }: { id: string }) {
  const [copy, setCopy] = useState("");
  async function share() {
    try {
      await navigator.clipboard.writeText(
        location.origin + "/questions/" + id + "/",
      );
      setCopy("Link copied");
    } catch {
      setCopy("Copy the address from your browser");
    }
    setTimeout(() => setCopy(""), 3500);
  }
  return (
    <button className={s.link} onClick={share} aria-live="polite">
      {copy || "Copy link"}
    </button>
  );
}

export function Manage({
  post,
  review = false,
  admin = false,
  canChoose = false,
}: {
  post: Post;
  review?: boolean;
  admin?: boolean;
  canChoose?: boolean;
}) {
  const { pending, send, message } = useChange();
  const [dialog, setDialog] = useState("");
  const [reason, setReason] = useState("Privacy");
  function act(kind: string) {
    send(kind, { id: post.id, reason }, () => setDialog(""));
  }
  return (
    <div>
      <div className={s.row}>
        {review && post.state === "pending" && (
          <>
            <button
              disabled={pending}
              className={s.primary}
              onClick={() => act("publish")}
            >
              Approve
            </button>
            <button
              disabled={pending}
              className={s.secondary}
              onClick={() => setDialog("decline")}
            >
              Decline
            </button>
          </>
        )}
        {review && !!post.flags?.length && (
          <button
            disabled={pending}
            className={s.secondary}
            onClick={() => act("dismiss")}
          >
            Dismiss reports
          </button>
        )}
        {post.state === "published" && admin && !post.mine && (
          <button className={s.link} onClick={() => setDialog("hide")}>
            Hide post
          </button>
        )}
        {canChoose && !post.mine && (
          <button
            className={s.link}
            disabled={pending}
            onClick={() => act(post.chosen ? "unaccept" : "accept")}
          >
            {post.chosen ? "Undo accepted answer" : "Accept answer"}
          </button>
        )}
        {!review && post.mine && post.state !== "hidden" && (
          <button className={s.link} onClick={() => setDialog("withdraw")}>
            Withdraw
          </button>
        )}
        {!review &&
          !post.mine &&
          !admin &&
          (post.reported ? (
            <small>Reported</small>
          ) : (
            <button className={s.link} onClick={() => setDialog("report")}>
              Report
            </button>
          ))}
      </div>
      {dialog && (
        <div className={s.confirm}>
          {dialog === "report" ? (
            <label>
              Reason for reporting
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {["Privacy", "Abuse", "Spam", "Misleading"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ) : (
            <p>
              {dialog === "decline"
                ? "Decline this submission?"
                : dialog === "hide"
                  ? "Hide this post from everyone?"
                  : post.parent
                    ? "Withdraw your answer?"
                    : "Withdraw your question? Its answers will also disappear from the public board."}
            </p>
          )}
          <div className={s.row}>
            <button
              className={s.primary}
              disabled={pending}
              onClick={() => act(dialog)}
            >
              {dialog === "report" ? "Send report" : "Confirm"}
            </button>
            <button className={s.link} onClick={() => setDialog("")}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {message && <small role="status">{message}</small>}
    </div>
  );
}

export function Prediction({
  post,
  login,
}: {
  post: Post;
  login: string | null;
}) {
  const { pending, send, message } = useChange();
  const total = post.results ? post.results[0] + post.results[1] : 0;
  return (
    <section className={s.predict}>
      <h2>
        {post.pick
          ? "Your prediction"
          : post.mine
            ? "Community predictions"
            : "What do you predict?"}
      </h2>
      <div className={s.choices}>
        {(["a", "b"] as const).map((k, i) => (
          <button
            key={k}
            aria-pressed={post.pick === k}
            disabled={pending || !!post.pick || post.mine || !!login}
            onClick={() => send("predict", { id: post.id, pick: k })}
          >
            <span>{k.toUpperCase()}</span>
            <strong>{post[k]}</strong>
            {post.results && (
              <b>{Math.round((post.results[i] * 100) / total)}%</b>
            )}
          </button>
        ))}
      </div>
      <small>
        {login ? (
          <Link className={s.link} href={login}>
            Sign in to make a prediction
          </Link>
        ) : total ? (
          total + " predictions · These are the community’s guesses."
        ) : post.pick || post.mine ? (
          "Results appear after three predictions."
        ) : (
          "Choose once, then compare your reasoning with others."
        )}
      </small>
      {message && <p role="status">{message}</p>}
    </section>
  );
}

export function Composer({
  parent,
  challenge = false,
  subject = "",
  login,
  signIn,
}: {
  signIn: string;
  parent?: string;
  challenge?: boolean;
  subject?: string;
  login: string | null;
}) {
  const [style, setStyle] = useState(
    parent ? "explanation" : challenge ? "challenge" : "question",
  );
  const [done, setDone] = useState(false);
  const [chosen, setChosen] = useState(subjectName(subject));
  const { pending, send, message, status } = useChange();
  const [count, setCount] = useState(0);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: Record<string, string> = { style };
    if (parent) data.id = parent;
    for (const key of ["subject", "title", "body", "a", "b"])
      if (form.has(key)) data[key] = String(form.get(key));
    send(parent ? "answer" : "ask", data, () => setDone(true));
  }
  if (done)
    return (
      <div className={s.success} role="status">
        <h2>Sent for review</h2>
        <p>
          Your {parent ? "answer" : "question"} will be visible to everyone once
          approved.
        </p>
        <Link className={s.link} href="/questions/?sort=mine">
          Track your posts →
        </Link>
      </div>
    );
  return (
    <form onSubmit={submit} className={s.editor} id={parent ? "answer" : "ask"}>
      {parent && <h2>Write an answer</h2>}
      {login && (
        <p className={s.note}>
          <Link className={s.link} href={login} target="_blank" rel="noopener">
            Sign in or create an account
          </Link>{" "}
          in a new tab, then return here to submit.
        </p>
      )}
      <div
        className={s.row}
        role="group"
        aria-label={parent ? "Answer format" : "Question format"}
      >
        {(parent
          ? [
              ["explanation", "Explanation"],
              ["counterexample", "Counterexample"],
              ["experiment", "Experiment"],
            ]
          : [
              ["question", "Question"],
              ["challenge", "Open challenge"],
            ]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={s.pill}
            aria-pressed={style === value}
            onClick={() => setStyle(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {!parent && (
        <>
          <label>
            Subject
            <span className={s.choice}>
              <SubjectMark subject={chosen ?? "Other"} />
              <select
                required
                value={chosen ?? ""}
                name="subject"
                onChange={(e) => setChosen(subjectName(e.target.value))}
              >
                <option value="" disabled>
                  Choose a subject
                </option>
                {subjects.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </span>
          </label>
          <label>
            Question
            <input
              name="title"
              minLength={12}
              maxLength={150}
              required
              placeholder="What are you trying to figure out?"
            />
            <small>12–150 characters</small>
          </label>
        </>
      )}
      <label>
        {parent
          ? style === "experiment"
            ? "Describe a test and what you’d expect to see"
            : style === "counterexample"
              ? "Show a case where the idea breaks"
              : "Explain your reasoning"
          : style === "challenge"
            ? "Describe the assumption you want to test"
            : "Add context"}
        <textarea
          rows={parent ? 5 : 6}
          name="body"
          minLength={15}
          maxLength={2200}
          onChange={(e) => setCount(e.target.value.length)}
          required
          placeholder={
            parent
              ? "Walk through an example, step by step."
              : "Share what you’ve tried and where your reasoning gets stuck."
          }
        />
        <small>
          {count < 15 ? "15 characters minimum · " : ""}
          {count} / 2,200
        </small>
      </label>
      {style === "challenge" && (
        <fieldset>
          <legend>Two possible outcomes</legend>
          <p>Readers can make a prediction before they read the answers.</p>
          <div className={s.choices}>
            <label>
              Prediction A
              <input
                name="a"
                required
                maxLength={80}
                placeholder="The average rises"
              />
            </label>
            <label>
              Prediction B
              <input
                name="b"
                required
                maxLength={80}
                placeholder="The average falls"
              />
            </label>
          </div>
        </fieldset>
      )}
      <p className={s.note}>
        A moderator checks each {parent ? "answer" : "question"} before it
        appears in public. You can track it in My posts. Leave out names,
        contact details and links.
      </p>
      <div className={s.row}>
        <button className={s.primary} disabled={pending}>
          {pending ? "Sending…" : parent ? "Submit answer" : "Submit question"}
        </button>
        {!parent && (
          <Link
            className={s.link}
            href={chosen ? "/questions/?subject=" + chosen : "/questions/"}
          >
            Cancel
          </Link>
        )}
      </div>
      {message && (
        <p className={s.error} role="alert">
          {message}{" "}
          {status === "forbidden" && (
            <Link
              className={s.link}
              href={signIn}
              target="_blank"
              rel="noopener"
            >
              Open sign-in in a new tab ↗
            </Link>
          )}
          {(status === "duplicate" || status === "offline") && (
            <Link
              className={s.link}
              href="/questions/?sort=mine"
              target="_blank"
              rel="noopener"
            >
              Check My posts ↗
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
