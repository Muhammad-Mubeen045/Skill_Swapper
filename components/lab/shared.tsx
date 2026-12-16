"use client";
import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { subjects } from "@/lib/questions/types";
import { lessons } from "@/lib/pip/lessons";
import type { Task, Snapshot } from "@/lib/lab/store";
import { labAction } from "@/app/lab/actions";
import s from "./lab.module.css";

export type Work = Snapshot["work"][number];
type Context = {
  data: Snapshot;
  topic: string;
  setTopic: (topic: string) => void;
  login: string;
  busy: boolean;
  send: (task: Task) => ReturnType<typeof labAction>;
};
export const Desk = createContext<Context | null>(null);
export function useDesk() {
  return useContext(Desk)!;
}
export function Pick() {
  const { topic, setTopic } = useDesk();
  const current = lessons.find((l) => l.id === topic);
  return (
    <label className={s.pick}>
      Topic
      <select
        aria-label="Topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      >
        {subjects
          .filter((name) => name !== "Other")
          .map((name) => (
            <optgroup key={name} label={name}>
              {lessons
                .filter((l) => l.subject === name)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} · {l.level}
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
      {current && (
        <span>
          {current.subject} · {current.outcome}
        </span>
      )}
    </label>
  );
}
export function Join({ label = "Sign in to contribute" }: { label?: string }) {
  const { login } = useDesk();
  if (!login)
    return (
      <Link className={s.text} href="/questions/">
        Join the discussion →
      </Link>
    );
  return (
    <Link className={s.go} href={login}>
      {label} →
    </Link>
  );
}
export function Flag({ work }: { work: Work }) {
  const { data, busy, send } = useDesk();
  return data.account && !work.mine ? (
    <button
      className={s.text}
      disabled={busy}
      onClick={() => send({ op: "report", id: work.id })}
    >
      Report and hide
    </button>
  ) : null;
}
export function OpenWork({ work }: { work: Work }) {
  const { data, send, busy } = useDesk();
  const [options, setOptions] = useState<string[]>([]);
  const [solved, setSolved] = useState("");
  async function attempt(choice?: number) {
    const result = await send({
      id: work.id,
      op: choice === undefined ? "open" : "solve",
      choice,
    });
    if (result.options) setOptions(result.options);
    if (result.explanation) setSolved(result.explanation);
  }
  if (!data.account) return <Join label="Sign in to attempt" />;
  if (work.mine) return <small>Your own contribution</small>;
  return (
    <div>
      {solved ? (
        <p className={s.answer}>{solved}</p>
      ) : options.length ? (
        <div className={s.row}>
          {options.map((value, i) => (
            <button key={i} disabled={busy} onClick={() => attempt(i)}>
              {value}
            </button>
          ))}
        </div>
      ) : (
        <button disabled={busy} className={s.go} onClick={() => attempt()}>
          {work.kind === "lesson" && !work.opened
            ? "Unlock practice · 1 credit"
            : "Try this question →"}
        </button>
      )}
      <p>
        <Flag work={work} />
      </p>
    </div>
  );
}
export function Need() {
  const { topic, send, busy, data, login } = useDesk();
  if (!login) return null;
  const active = data.wants.includes(topic);
  return data.account ? (
    <button
      disabled={busy}
      onClick={() => send({ op: active ? "withdraw" : "need", topic })}
    >
      {active ? "Withdraw my request" : "Request a group lesson"}
    </button>
  ) : (
    <Join label="Sign in to request a group lesson" />
  );
}
