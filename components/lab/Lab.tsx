"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Snapshot, Task } from "@/lib/lab/store";
import { labAction } from "@/app/lab/actions";
import { spaces, path, type Space } from "@/lib/lab/catalog";
import { lessons, lessonPath } from "@/lib/pip/lessons";
import { completed } from "@/lib/pip/progress";
import { Pip } from "../pip/Pip";
import { Cafe } from "./Cafe";
import { Badge } from "./Badges";
import { Match, Exam, Passport } from "./Practice";
import { Museum, Mission, Studio, Review, Rooms } from "./Community";
import { Desk, useDesk } from "./shared";
import s from "./lab.module.css";

const labels: Record<Space, [string, string]> = {
  home: [
    "Your learning lab",
    "Build skills through explanations, exercises and collaborative practice.",
  ],
  match: [
    "Compare explanations",
    "Try three explanations of the same idea before you see who wrote them.",
  ],
  passport: [
    "Skill Passport",
    "Your practice, return challenges and reviewed work in one place.",
  ],
  museum: [
    "Common mistakes",
    "Identify errors in worked examples and improve your reasoning.",
  ],
  mission: [
    "Applied project: campus café",
    "Apply finance, programming, design and writing skills to a shared project.",
  ],
  exam: ["Exam room", "Find the gaps, make a plan and take a fresh mock test."],
  rooms: [
    "Live practice",
    "Join a tutor for three questions. No camera or microphone needed.",
  ],
  studio: [
    "Teacher Studio",
    "See what learners need and turn one tricky idea into a lesson.",
  ],
  review: [
    "Review desk",
    "Check accuracy, safety and privacy before a contribution goes live.",
  ],
};
function Home({ done }: { done: string[] }) {
  const { data, login } = useDesk();
  const coach = data.account?.teacher;
  const count = done.length;
  const next = lessons.find((l) => !done.includes(l.id)) ?? lessons[0];
  const first = coach
    ? "studio"
    : data.account?.moderator
      ? "review"
      : "passport";
  const order: Space[] = coach
    ? ["studio", "rooms", "mission", "museum", "passport", "match", "exam"]
    : ["match", "exam", "museum", "mission", "rooms", "studio"];
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const due = data.progress.filter((x) => !x.passed && x.due <= now).length;
  return (
    <>
      <section className={s.hero}>
        <div>
          <span className={s.kicker}>
            {coach
              ? "Teaching desk"
              : count
                ? "Welcome back"
                : "Study and practice"}
          </span>
          <h1>
            {coach ? "What needs" : "Your learning"}
            <br />
            <em>{coach ? "explaining?" : "lab."}</em>
          </h1>
          <p>
            {coach
              ? "Find a topic people are asking about. Make a two-minute lesson or run a live round."
              : due
                ? due +
                  " return challenges ready. See what you remember without hints."
                : count === lessons.length
                  ? "You’ve completed every topic. Review a lesson or try an applied project."
                  : "Explore a topic, compare explanations and check your understanding."}
          </p>
          <div className={s.row}>
            <Link className={s.go} href={path(first)}>
              {coach
                ? "Open studio"
                : first === "review"
                  ? "Review work"
                  : due
                    ? "Try a return challenge"
                    : "Skill Passport"}{" "}
              →
            </Link>
            <Link
              className={s.text}
              href={coach ? path("rooms") : lessonPath(next)}
            >
              {coach ? "Host a round" : "Start practice"}
            </Link>
          </div>
        </div>
        <div className={s.art}>
          <Pip mood={count ? "happy" : "curious"} />
          <div className={s.ticket}>
            <b>
              {count} / {lessons.length}
            </b>{" "}
            topics taught
          </div>
        </div>
      </section>
      {count > 0 && (
        <Link className={s.text} href="/lab/mission/#toolkit">
          Try Pip’s café tools ·{" "}
          {
            new Set(
              lessons.filter((l) => done.includes(l.id)).map((l) => l.subject),
            ).size
          }{" "}
          of {new Set(lessons.map((l) => l.subject)).size} unlocked →
        </Link>
      )}
      <div className={s.tiles}>
        {order
          .filter((key) => login || !["rooms", "studio"].includes(key))
          .map((key) => (
            <Link href={path(key)} key={key}>
              <Badge kind={key} />
              <h2>{labels[key][0]}</h2>
              <p>{labels[key][1]}</p>
              <b aria-hidden="true">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M4 16 16 4M4 4h12v12" />
                </svg>
              </b>
            </Link>
          ))}
      </div>
    </>
  );
}

export function Lab({
  data,
  space,
  initial,
  login,
}: {
  data: Snapshot;
  space: Space;
  initial: string;
  login: string;
}) {
  const [topic, setCurrent] = useState(initial);
  function setTopic(value: string) {
    setCurrent(value);
    const url = new URL(window.location.href);
    url.searchParams.set("topic", value);
    window.history.replaceState(null, "", url);
  }
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navigation.current,
      active = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && active && nav.scrollWidth > nav.clientWidth)
      nav.scrollLeft =
        active.offsetLeft - (nav.clientWidth - active.clientWidth) / 2;
  }, [space]);
  const [device, setDevice] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const router = useRouter();
  const account = data.account;
  useEffect(() => {
    if (!account)
      try {
        setDevice(
          lessons.filter((l) => completed(l).some(Boolean)).map((l) => l.id),
        );
      } catch {}
  }, [account]);
  const done = account ? data.progress.map((x) => x.topic) : device;
  async function send(task: Task) {
    if (lock.current) return { ok: false, message: "Saving…" };
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      const result = await labAction(task);
      setNotice(result.message);
      if (result.ok) router.refresh();
      return result;
    } catch {
      const message = "Connection interrupted. Refresh to check your work.";
      setNotice(message);
      return { ok: false, message };
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 5500);
    return () => clearTimeout(id);
  }, [notice]);

  return (
    <Desk.Provider value={{ data, topic, setTopic, login, busy, send }}>
      <main id="main-content" className={s.lab}>
        <div className={s.shell}>
          <aside className={s.sidebar}>
            <span className={s.kicker}>Learning lab</span>
            <nav ref={navigation} aria-label="Learning lab">
              {spaces
                .filter(
                  ([key]) =>
                    (key !== "review" || account?.moderator) &&
                    (login || !["rooms", "studio"].includes(key)),
                )
                .map(([key, label]) => (
                  <Link
                    className={s.navItem}
                    key={key}
                    href={path(
                      key,
                      ["match", "studio", "rooms", "museum"].includes(key)
                        ? topic
                        : undefined,
                    )}
                    aria-current={key === space ? "page" : undefined}
                  >
                    <Badge kind={key} />
                    {label}
                  </Link>
                ))}
              <Link href="/questions/" className={s.navItem}>
                <Badge kind="match" />
                Questions
              </Link>
            </nav>
            <div className={s.bank}>
              <b>
                {account
                  ? account.credits +
                    (account.credits === 1 ? " credit" : " credits")
                  : login
                    ? "Guest practice"
                    : "Device practice"}
              </b>
              <p>
                {account
                  ? "Earn one for approved work. Spend one on a teacher’s challenge. No cash value."
                  : login
                    ? "Sign in for return challenges, live practice and credit swaps."
                    : "This browser keeps your practice record. Ask the community for help with a topic."}
              </p>
              <Link
                href={
                  account
                    ? data.demo
                      ? "/pilot/"
                      : "/account/"
                    : login || "/questions/"
                }
              >
                {account ? "My account" : login ? "Sign in" : "Questions"} →
              </Link>
            </div>
          </aside>
          <div className={s.content}>
            <div className={s.ribbon}>
              <span>
                {account
                  ? (data.demo ? "Local demo · " : "") + account.role
                  : login
                    ? "Guest practice"
                    : "Device practice"}
              </span>
              <Link href={account || !login ? path("passport") : login}>
                {account
                  ? account.credits +
                    (account.credits === 1 ? " credit" : " credits") +
                    " · My work"
                  : login
                    ? "Sign in to save"
                    : "Skill Passport"}{" "}
                →
              </Link>
            </div>
            {space !== "home" && (
              <header className={s.header}>
                <h1>{labels[space][0]}</h1>
                <p>{labels[space][1]}</p>
              </header>
            )}
            {space === "home" && <Home done={done} />}
            {space === "match" && <Match />}
            {space === "passport" && <Passport done={done} />}
            {space === "museum" && <Museum />}
            {space === "mission" && (
              <>
                <Mission />
                <Cafe done={done} />
              </>
            )}
            {space === "exam" && <Exam />}
            {!login && ["studio", "rooms"].includes(space) && (
              <section className={s.panel}>
                <h2>Shared practice is unavailable</h2>
                <p>
                  Join a community discussion or review a topic at your own
                  pace.
                </p>
                <Link className={s.text} href="/questions/">
                  Browse questions →
                </Link>
              </section>
            )}
            {login && space === "studio" && <Studio />}
            {login && space === "rooms" && <Rooms />}
            {space === "review" && <Review />}
          </div>
        </div>
        {notice && (
          <button
            className={s.toast}
            onClick={() => setNotice("")}
            aria-label="Dismiss update"
          >
            <span role="status">{notice}</span> ×
          </button>
        )}
      </main>
    </Desk.Provider>
  );
}

