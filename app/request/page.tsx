"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { subjects, subjectName, subjectPath } from "@/lib/questions/types";
import { findLesson, variantIndex } from "@/lib/pip/lessons";
import { Footer } from "@/components/Footer";

type RequestDraft = {
  subject: string;
  topic: string;
  level: string;
  goal: string;
  duration: string;
  language: string;
  budget: string;
};

const emptyDraft: RequestDraft = {
  subject: "",
  topic: "",
  level: "",
  goal: "",
  duration: "30 minutes",
  language: "Urdu or English",
  budget: "",
};

const draftKey = "skill-swapper-request-draft";
const levels = ["School", "College", "University"];
const durations = ["15 minutes", "30 minutes", "60 minutes"];
const languages = ["Urdu or English", "Urdu", "English"];

function readDraft(value: string): RequestDraft | null {
  let data: Partial<RequestDraft> | null;
  try {
    data = JSON.parse(value);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;

  const text = (field: unknown, limit: number) =>
    typeof field === "string" ? field.slice(0, limit) : "";
  const choice = (
    field: string | undefined,
    options: readonly string[],
    fallback = "",
  ) => (field && options.includes(field) ? field : fallback);

  const budget = typeof data.budget === "string" ? Number(data.budget) : NaN;

  return {
    subject: choice(data.subject, subjects),
    level: choice(data.level, levels),
    topic: text(data.topic, 100),
    goal: text(data.goal, 600),
    duration: choice(data.duration, durations, emptyDraft.duration),
    language: choice(data.language, languages, emptyDraft.language),
    budget:
      Number.isInteger(budget) && budget >= 1 && budget <= 100000
        ? String(budget)
        : "",
  };
}

export default function RequestPage() {
  const [draft, setDraft] = useState<RequestDraft>(emptyDraft);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [message, setMessage] = useState("");

  const [suggestion, setSuggestion] = useState<RequestDraft | null>(null);
  const [fromPip, setFromPip] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lesson = findLesson(params.get("lesson"));
    let proposed: RequestDraft | null = null;
    if (lesson) {
      const variant = variantIndex(lesson, params.get("challenge"));
      const step = params.get("step");
      const question =
        step === "3"
          ? lesson.tests[variant].prompt
          : step === "2"
            ? lesson.why
            : lesson.task;
      proposed = {
        ...emptyDraft,
        level: lesson.level,
        subject: lesson.subject,
        topic: lesson.title,
        goal:
          "I got stuck on this example from Teach Pip. “" +
          question +
          "” " +
          lesson.goal,
      };
      setDraft(proposed);
      setFromPip(true);
    }
    const selected = subjectName(params.get("subject"));
    if (!proposed && selected) {
      proposed = { ...emptyDraft, subject: selected };
      setDraft(proposed);
    }
    try {
      const stored = window.localStorage.getItem(draftKey);
      const existing = stored && readDraft(stored);
      if (existing) {
        setDraft(existing);
        setSuggestion(
          lesson || proposed?.subject !== existing.subject ? proposed : null,
        );
        setHasSavedDraft(true);
        setMessage("Saved draft loaded from this browser.");
        return;
      }
      if (stored)
        setMessage(
          "The previous draft could not be read. You can save a new one.",
        );
    } catch {
      setMessage("This browser is blocking draft storage.");
    }
  }, []);

  function update(field: keyof RequestDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage(hasSavedDraft ? "Unsaved changes." : "");
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !draft.subject &&
      !draft.level &&
      !draft.topic.trim() &&
      !draft.goal.trim() &&
      !draft.budget
    ) {
      setMessage(
        "Add a subject, topic, learning goal, level, or budget before saving.",
      );
      return;
    }

    try {
      const savedDraft = {
        ...draft,
        budget: draft.budget ? String(Number(draft.budget)) : "",
      };
      window.localStorage.setItem(draftKey, JSON.stringify(savedDraft));
      setDraft(savedDraft);
      setHasSavedDraft(true);
      setMessage("Draft saved in this browser.");
    } catch {
      setMessage(
        "The draft could not be saved. Your notes are still visible on this page.",
      );
    }
  }

  function clearDraft() {
    try {
      window.localStorage.removeItem(draftKey);
      setHasSavedDraft(false);
      setDraft(emptyDraft);
      setFromPip(false);
      setSuggestion(null);
      setMessage("Draft cleared from this browser.");
    } catch {
      setMessage("The saved draft could not be cleared.");
    }
  }

  return (
    <>
      <SiteNav />
      <main className="inner-page" id="main-content">
        <section className="page-banner request-banner">
          <div className="shell">
            <p className="eyebrow">
              <span className="eyebrow-line" /> Start with the question
            </p>
            <h1>
              Plan a lesson<span>.</span>
            </h1>
            <p>
              Save a private outline for a tutor, or{" "}
              <Link
                className="text-link"
                href={subjectPath("/questions/ask/", draft.subject)}
              >
                ask the community
              </Link>
              .
            </p>
          </div>
          <div className="banner-glyph" aria-hidden="true">
            ?
          </div>
        </section>
        <section className="shell request-layout" id="lesson-draft">
          <form className="request-form" onSubmit={saveDraft}>
            <div className="form-heading">
              <span>YOUR LEARNING REQUEST</span>
              <p>
                {fromPip && !suggestion
                  ? "Edit your question from Teach Pip."
                  : "Describe one topic you want help with."}
              </p>
              {suggestion && (
                <div className="pilot-notice">
                  You have a saved draft.{" "}
                  {fromPip
                    ? "Use the question from " + suggestion.topic + " instead?"
                    : "Start a new " + suggestion.subject + " request?"}{" "}
                  Your previous draft stays saved until you save the new one.
                  <div className="draft-buttons">
                    <button
                      type="button"
                      className="button button-dark"
                      onClick={() => {
                        setDraft(suggestion);
                        setSuggestion(null);
                        setMessage(
                          "Unsaved question. Saving will replace your previous draft.",
                        );
                      }}
                    >
                      {fromPip
                        ? "Use Pip’s question"
                        : "Start " + suggestion.subject + " draft"}
                    </button>
                    <button
                      type="button"
                      className="text-link clear-draft"
                      onClick={() => {
                        setSuggestion(null);
                        setFromPip(false);
                      }}
                    >
                      Keep my draft
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="form-pair">
              <label>
                Subject
                <select
                  value={draft.subject}
                  onChange={(event) => update("subject", event.target.value)}
                >
                  <option value="">Choose a subject</option>
                  {subjects.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Learning level
                <select
                  value={draft.level}
                  onChange={(event) => update("level", event.target.value)}
                >
                  <option value="">Choose a level</option>
                  {levels.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Exact topic
              <input
                value={draft.topic}
                onChange={(event) => update("topic", event.target.value)}
                placeholder="For example, conditional probability"
                maxLength={100}
              />
            </label>
            <label>
              What would you like to understand?
              <textarea
                value={draft.goal}
                onChange={(event) => update("goal", event.target.value)}
                placeholder="Tell a tutor where you're stuck and what you'd like to achieve. Leave out names and private details."
                maxLength={600}
                rows={5}
              />
            </label>
            <div className="form-pair">
              <label>
                Lesson length
                <select
                  value={draft.duration}
                  onChange={(event) => update("duration", event.target.value)}
                >
                  {durations.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Preferred language
                <select
                  value={draft.language}
                  onChange={(event) => update("language", event.target.value)}
                >
                  {languages.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Budget in PKR
              <input
                inputMode="numeric"
                type="number"
                min="1"
                max="100000"
                step="1"
                value={draft.budget}
                onChange={(event) => update("budget", event.target.value)}
                placeholder="For example, 300"
              />
            </label>
            <div className="request-actions">
              <div className="draft-buttons">
                <button className="button button-dark" type="submit">
                  Save draft on this device
                </button>
                {hasSavedDraft && (
                  <button
                    className="text-link clear-draft"
                    type="button"
                    onClick={clearDraft}
                  >
                    Clear saved draft
                  </button>
                )}
              </div>
              <span role="status">{message}</span>
              <small>
                On a shared device, someone else using this browser can see a
                saved draft.
              </small>
            </div>
          </form>
          <aside className="draft-preview">
            <div className="draft-preview-head">
              <span>YOUR DRAFT</span>
              <span>LIVE PREVIEW</span>
            </div>
            <div className="preview-topic">
              {draft.topic || "Your topic goes here."}
            </div>
            <div className="preview-subject">
              {draft.subject || "Subject"} · {draft.level || "Learning level"}
            </div>
            <p>
              {draft.goal ||
                "Tell a tutor what you want to understand. Your learning goal will appear here as you write."}
            </p>
            <div className="preview-facts">
              <div>
                <span>DURATION</span>
                <strong>{draft.duration}</strong>
              </div>
              <div>
                <span>LANGUAGE</span>
                <strong>{draft.language}</strong>
              </div>
              <div>
                <span>BUDGET</span>
                <strong>
                  {draft.budget ? `PKR ${draft.budget}` : "To be decided"}
                </strong>
              </div>
            </div>
            <div className="preview-caption">
              Only people using this browser can see this draft. Saving it does
              not contact a tutor.
            </div>
            <Link href={subjectPath("/explore/", draft.subject)}>
              Explore tutors
            </Link>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
