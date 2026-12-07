"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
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

export default function RequestPage() {
  const [draft, setDraft] = useState<RequestDraft>(emptyDraft);
  const [saved, setSaved] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("skill-swapper-request-draft");
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<RequestDraft>;
        setDraft({ ...emptyDraft, ...parsed });
        setSaved(true);
      }
    } catch {
      setStorageAvailable(false);
    }
  }, []);

  function update(field: keyof RequestDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  function saveDraft() {
    try {
      window.localStorage.setItem(
        "skill-swapper-request-draft",
        JSON.stringify(draft),
      );
      setSaved(true);
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }

  return (
    <>
      <SiteNav />
      <main className="inner-page">
        <section className="page-banner request-banner">
          <div className="shell">
            <p className="eyebrow">
              <span className="eyebrow-line" /> Start with the question
            </p>
            <h1>
              What would you
              <br />
              <em>like to learn?</em>
            </h1>
            <p>
              Build a focused lesson request. For now, you can save a draft on
              this device while the booking system is being built.
            </p>
          </div>
          <div className="banner-glyph" aria-hidden="true">
            ?
          </div>
        </section>
        <section className="shell request-layout">
          <div className="request-form">
            <div className="form-heading">
              <span>YOUR LEARNING REQUEST</span>
              <p>Describe one topic you want help with.</p>
            </div>
            <div className="form-pair">
              <label>
                Subject
                <select
                  value={draft.subject}
                  onChange={(event) => update("subject", event.target.value)}
                >
                  <option value="">Choose a subject</option>
                  <option>Mathematics</option>
                  <option>Programming</option>
                  <option>English</option>
                  <option>Science</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Learning level
                <select
                  value={draft.level}
                  onChange={(event) => update("level", event.target.value)}
                >
                  <option value="">Choose a level</option>
                  <option>School</option>
                  <option>College</option>
                  <option>University</option>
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
                  <option>15 minutes</option>
                  <option>30 minutes</option>
                  <option>60 minutes</option>
                </select>
              </label>
              <label>
                Preferred language
                <select
                  value={draft.language}
                  onChange={(event) => update("language", event.target.value)}
                >
                  <option>Urdu or English</option>
                  <option>Urdu</option>
                  <option>English</option>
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
                value={draft.budget}
                onChange={(event) => update("budget", event.target.value)}
                placeholder="For example, 300"
              />
            </label>
            <div className="request-actions">
              <button
                className="button button-dark"
                type="button"
                onClick={saveDraft}
              >
                Save draft on this device
              </button>
              <span role="status">
                {saved
                  ? "Draft saved in this browser."
                  : !storageAvailable
                    ? "Browser storage is unavailable. Your draft is visible until you leave this page."
                    : ""}
              </span>
              <small>
                On a shared device, someone else using this browser can see a
                saved draft.
              </small>
            </div>
          </div>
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
              This draft stays in this browser. Request publishing will open
              when secure accounts and tutor matching are connected.
            </div>
            <Link href="/explore">
              Explore sample tutors <span aria-hidden="true">↗</span>
            </Link>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
