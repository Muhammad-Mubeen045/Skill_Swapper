import Link from "next/link";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import type { Failure } from "@/lib/questions/service";
import { Retry } from "./Interact";
import { SubjectMark } from "../SubjectMark";
import {
  link,
  subjects,
  subjectName,
  subjectPath,
  type Filter,
  type Post,
} from "@/lib/questions/types";
import s from "./board.module.css";

export function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className={s.board} id="main-content">
        {children}
      </main>
      <Footer />
    </>
  );
}
export function Unavailable({ reason }: { reason: Failure }) {
  return (
    <Frame>
      <section className={s.panel}>
        <h1>We couldn’t load this discussion.</h1>
        <p>
          {reason === "setup"
            ? "Community questions are temporarily unavailable. Please try again later."
            : reason === "slow"
              ? "Please wait a minute before trying again."
              : reason === "forbidden"
                ? "Check your account access and sign in again."
                : "The question service didn’t respond as expected. Try loading this page again."}
        </p>
        {reason === "setup" && process.env.NODE_ENV === "development" && (
          <p>
            Run <code>npm run check:questions</code> in the project folder to
            check the Supabase setup.
          </p>
        )}
        <div className={s.row}>
          <Retry />
          <Link className={s.link} href="/subjects/">
            Browse subjects →
          </Link>
        </div>
      </section>
    </Frame>
  );
}
export function SubjectTag({ value }: { value: string }) {
  const name = subjectName(value) ?? "Other";
  return (
    <Link className={s.subjectTag} href={subjectPath("/questions/", name)}>
      <SubjectMark subject={name} />
      {name}
    </Link>
  );
}
export function Byline({ post }: { post: Post }) {
  return (
    <div className={s.by}>
      <span className={s.avatar} aria-hidden="true">
        {post.author === "Skill Swapper"
          ? "SS"
          : post.author.slice(-2).toUpperCase()}
      </span>
      <span>{post.mine ? "You" : post.author}</span>
      {post.teacher && <strong>Tutor</strong>}
      <time dateTime={post.date}>
        {new Date(post.date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })}
      </time>
    </div>
  );
}
export function Pager({ filter, more }: { filter: Filter; more: boolean }) {
  if (filter.page === 1 && !more) return null;
  return (
    <nav className={s.pager} aria-label="Pages">
      {filter.page > 1 && (
        <Link
          className={s.link}
          href={link({ ...filter, page: filter.page - 1 })}
        >
          ← Previous
        </Link>
      )}
      <span>Page {filter.page}</span>
      {more && (
        <Link
          className={s.link}
          href={link({ ...filter, page: filter.page + 1 })}
        >
          Next →
        </Link>
      )}
    </nav>
  );
}
export function Search({ filter }: { filter: Filter }) {
  const tutors = filter.mode === "tutors";
  return (
    <form
      className={s.search}
      method="get"
      action={tutors ? "/explore/" : "/questions/"}
    >
      {!tutors && <input type="hidden" name="sort" value={filter.mode} />}
      <label>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          aria-label={tutors ? "Search tutor answers" : "Search questions"}
          type="search"
          name="q"
          defaultValue={filter.term}
          maxLength={100}
          placeholder={tutors ? "Search explanations" : "Search questions"}
        />
      </label>
      <select
        name="subject"
        aria-label="Filter by subject"
        defaultValue={filter.discipline}
      >
        <option value="">All subjects</option>
        {subjects.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <button className={s.secondary}>Search</button>
    </form>
  );
}
export function ChallengeAside({ filter }: { filter: Filter }) {
  return (
    <aside className={s.rail}>
      <nav className={s.subjects} aria-label="Questions by subject">
        <h2>Subjects</h2>
        {subjects.map((name) => {
          const active = name === filter.discipline;
          return (
            <Link
              key={name}
              aria-current={active ? "page" : undefined}
              href={link({
                ...filter,
                discipline: active ? "" : name,
                page: 1,
              })}
            >
              <SubjectMark subject={name} />
              {name}
              <span>{active ? "Clear" : "→"}</span>
            </Link>
          );
        })}
        <Link
          href={subjectPath(
            "/subjects/",
            filter.discipline === "Other" ? null : filter.discipline,
          )}
          className={s.link}
        >
          Browse practice lessons →
        </Link>
      </nav>
      <section className={s.invite}>
        <svg
          width="164"
          viewBox="0 0 190 116"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M8 78Q7 17 88 20T173 78" strokeDasharray="3 8" />
          <g transform="rotate(-9 59 56)">
            <path
              d="M21 21h70q10 0 10 10v48q0 9-10 9H54l-20 16V88H21q-10 0-10-9V31q0-10 10-10Z"
              fill="#fffdf5"
            />
            <path d="m38 69 16-34h6l15 34M44 57h24" strokeWidth="5" />
          </g>
          <g transform="rotate(8 137 65)">
            <path
              d="M108 32h62q10 0 10 10v43q0 9-10 9h-2v15l-19-15h-41q-10 0-10-9V42q0-10 10-10Z"
              fill="#ffba81"
            />
            <path
              d="M128 79V47h13c13 0 13 15 1 15h-14 14c15 0 15 17 0 17Z"
              strokeWidth="5"
            />
          </g>
          <path d="M94 15V3m9 15 8-10M83 13 77 6" />
        </svg>
        <h2>Put an idea to the test.</h2>
        <p>
          Give people two possible outcomes. Let them predict, then ask them to
          prove it or find a counterexample.
        </p>
        <Link
          className={s.link}
          href={
            "/questions/ask/?type=challenge" +
            (filter.discipline ? "&subject=" + filter.discipline : "")
          }
        >
          Start an open challenge →
        </Link>
      </section>
      <div className={s.guidance}>
        <h3>What makes a good answer?</h3>
        <p>
          Show your reasoning. Name the assumption that matters. Leave a small
          example someone else can check.
        </p>
      </div>
    </aside>
  );
}

