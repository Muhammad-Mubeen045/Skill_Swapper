"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { SubjectMark } from "@/components/SubjectMark";

const tutors = [
  {
    name: "Ayesha K.",
    initials: "AK",
    subject: "Mathematics",
    focus: "Algebra · Calculus",
    level: "School · College",
    language: "Urdu · English",
    rate: 250,
    color: "violet",
    note: "I break difficult methods into smaller steps you can practise yourself.",
  },
  {
    name: "Hamza R.",
    initials: "HR",
    subject: "Programming",
    focus: "Python · Web basics",
    level: "College · University",
    language: "English · Urdu",
    rate: 300,
    color: "orange",
    note: "Bring a problem or a project idea and we will work through the thinking together.",
  },
  {
    name: "Sana M.",
    initials: "SM",
    subject: "English",
    focus: "Writing · Speaking",
    level: "School · University",
    language: "English",
    rate: 220,
    color: "teal",
    note: "Practise clear communication with patient, practical feedback.",
  },
  {
    name: "Bilal A.",
    initials: "BA",
    subject: "Science",
    focus: "Physics · Chemistry",
    level: "School · College",
    language: "Urdu · English",
    rate: 280,
    color: "blue",
    note: "Turn equations and experiments into ideas that make sense.",
  },
] as const;

const subjects = [
  "All subjects",
  "Mathematics",
  "Programming",
  "English",
  "Science",
];

export default function ExplorePage() {
  const [subject, setSubject] = useState("All subjects");
  const [query, setQuery] = useState("");
  const [selectedTutor, setSelectedTutor] = useState<
    (typeof tutors)[number] | null
  >(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const profileTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "subject",
    );
    if (requested && subjects.includes(requested)) setSubject(requested);
  }, []);

  useEffect(() => {
    if (selectedTutor && !dialog.current?.open) dialog.current?.showModal();
  }, [selectedTutor]);

  function closeDetails() {
    setSelectedTutor(null);
    profileTrigger.current?.focus();
  }

  const filteredTutors = useMemo(
    () =>
      tutors.filter((tutor) => {
        const matchesSubject =
          subject === "All subjects" || tutor.subject === subject;
        const searchable =
          `${tutor.name} ${tutor.subject} ${tutor.focus} ${tutor.level} ${tutor.language}`.toLowerCase();
        return (
          matchesSubject && searchable.includes(query.trim().toLowerCase())
        );
      }),
    [subject, query],
  );

  return (
    <>
      <SiteNav />
      <main className="inner-page" id="main-content">
        <section className="page-banner">
          <div className="shell">
            <p className="eyebrow">
              <span className="eyebrow-line" /> Explore the possibilities
            </p>
            <h1>
              Find your
              <br />
              <em>kind of tutor.</em>
            </h1>
            <p>
              Search by subject, topic, or language to find an example that
              fits.
            </p>
          </div>
          <div className="banner-glyph" aria-hidden="true">
            S
          </div>
        </section>
        <section className="shell explore-content">
          <div className="preview-callout">
            <span className="callout-marker">DEMO PROFILES</span>
            <p>
              These are sample profiles and rates. Booking is in development.
            </p>
          </div>
          <Link href="/lab/match/" className="button button-dark">Try an explanation before choosing a tutor →</Link>
          <div className="search-row">
            <label htmlFor="tutor-search">Search tutors and topics</label>
            <input
              id="tutor-search"
              type="search"
              placeholder="Try “algebra” or “Python”"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div
            className="subject-filters"
            role="group"
            aria-label="Filter by subject"
          >
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                className={subject === item ? "active" : ""}
                onClick={() => setSubject(item)}
                aria-pressed={subject === item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="results-line">
            <h2>Example tutor profiles</h2>
            <span role="status">{filteredTutors.length} shown</span>
          </div>
          {filteredTutors.length ? (
            <div className="tutor-grid">
              {filteredTutors.map((tutor) => (
                <article className="tutor-card" key={tutor.name}>
                  <div
                    className={`tutor-avatar avatar-${tutor.color}`}
                    aria-hidden="true"
                  >
                    {tutor.initials}
                    <span>✳</span>
                  </div>
                  <div className="tutor-content">
                    <span className="tutor-subject">
                      <SubjectMark subject={tutor.subject} />
                      {tutor.subject}
                    </span>
                    <h3>{tutor.name}</h3>
                    <p className="tutor-focus">{tutor.focus}</p>
                    <p className="tutor-note">“{tutor.note}”</p>
                    <div className="tutor-tags">
                      <span>{tutor.level}</span>
                      <span>{tutor.language}</span>
                    </div>
                    <div className="tutor-bottom">
                      <div>
                        <small>Example / 30 min</small>
                        <strong>PKR {tutor.rate}</strong>
                      </div>
                      <button
                        aria-label={`View details for ${tutor.name}`}
                        onClick={(event) => {
                          profileTrigger.current = event.currentTarget;
                          setSelectedTutor(tutor);
                        }}
                      >
                        View details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No examples match your search.</h3>
              <p>Try another topic or clear the subject filter.</p>
              <button
                onClick={() => {
                  setQuery("");
                  setSubject("All subjects");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <div className="explore-cta">
            <div>
              <h2>Can’t find your exact topic?</h2>
              <p>
                Write down what you want to learn and shape a request around it.
              </p>
            </div>
            <Link className="button button-dark" href="/request">
              Draft a request
            </Link>
          </div>
        </section>
      </main>
      {selectedTutor && (
        <dialog
          ref={dialog}
          className="tutor-modal"
          aria-labelledby="modal-heading"
          onClose={closeDetails}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < bounds.left ||
              event.clientX > bounds.right ||
              event.clientY < bounds.top ||
              event.clientY > bounds.bottom
            ) {
              event.currentTarget.close();
            }
          }}
        >
          <button
            className="modal-close"
            aria-label="Close details"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <div
            className={`tutor-avatar avatar-${selectedTutor.color}`}
            aria-hidden="true"
          >
            {selectedTutor.initials}
            <span>✳</span>
          </div>
          <span className="tutor-subject">
            <SubjectMark subject={selectedTutor.subject} />
            Example tutor profile · {selectedTutor.subject}
          </span>
          <h2 id="modal-heading">{selectedTutor.name}</h2>
          <p>{selectedTutor.note}</p>
          <dl>
            <div>
              <dt>Focus</dt>
              <dd>{selectedTutor.focus}</dd>
            </div>
            <div>
              <dt>Levels</dt>
              <dd>{selectedTutor.level}</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{selectedTutor.language}</dd>
            </div>
            <div>
              <dt>Example price</dt>
              <dd>PKR {selectedTutor.rate} / 30 min</dd>
            </div>
          </dl>
          <div className="modal-note">
            This is a sample profile. You can use the subject to start a
            practice draft.
          </div>
          <Link
            className="button button-dark"
            href={`/request?subject=${encodeURIComponent(selectedTutor.subject)}`}
          >
            Draft your question
          </Link>
        </dialog>
      )}
      <Footer />
    </>
  );
}
