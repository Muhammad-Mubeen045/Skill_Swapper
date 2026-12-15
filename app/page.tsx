import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { PricingLab } from "@/components/PricingLab";
import { SubjectMark } from "@/components/SubjectMark";

const subjects = [
  {
    name: "Mathematics",
    detail: "Algebra and calculus",
    className: "subject-maths",
  },
  {
    name: "Programming",
    detail: "Python and web basics",
    className: "subject-code",
  },
  {
    name: "English",
    detail: "Writing and speaking",
    className: "subject-english",
  },
  {
    name: "Science",
    detail: "Physics and chemistry",
    className: "subject-science",
  },
] as const;

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main-content">
        <section className="hero">
          <div className="hero-grid shell">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" /> Live online tutoring in
                Pakistan
              </p>
              <h1>
                Find help with
                <br />
                <span className="hero-emphasis">one topic</span>
                <span className="hero-period">.</span>
              </h1>
              <p className="hero-description">
                Explore how a short, one-to-one lesson could work for you.
                Browse sample tutors, compare example prices, or draft a
                question.
              </p>
              <div className="hero-actions">
                <Link className="button button-accent" href="/explore">
                  Explore tutors
                </Link>
                <Link className="text-link" href="/request">
                  Draft a learning request
                </Link>
              </div>
              <div className="hero-meta">
                <span>School · College · University</span>
                <span>Live lessons · Pakistan</span>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-topline">
                <span>THE LEARNING EXCHANGE</span>
                <span>SK / SW</span>
              </div>
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-arc art-arc-left" />
              <div className="art-arc art-arc-right" />
              <div className="art-crossing">
                <span>you</span>
                <span className="crossing-dot" />
                <span>your tutor</span>
              </div>
              <div className="art-card art-card-question">
                <span>THE QUESTION</span>
                <strong>“I almost get it.”</strong>
              </div>
              <div className="art-card art-card-answer">
                <span>THE MOMENT</span>
                <strong>“Now I do.”</strong>
              </div>
              <span className="art-bottomline">
                TWO MINDS / ONE BREAKTHROUGH
              </span>
            </div>
          </div>
        </section>

        <div className="preview-status">
          <div className="shell">
            <strong>Website preview</strong>
            <p>
              Explore sample tutors and save a draft on this device. Account
              access and bookings are in development.
            </p>
          </div>
        </div>

        <section className="path-section shell" id="how-it-works">
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow-line" /> Two ways to start
            </p>
            <h2>
              Your question.
              <br />
              <em>Your way in.</em>
            </h2>
            <p>
              Start with a subject or write down the exact question you want to
              ask.
            </p>
          </div>
          <div className="path-grid">
            <Link className="path-card path-card-light" href="/explore">
              <span className="path-icon" aria-hidden="true">
                ◎
              </span>
              <span className="path-kicker">BROWSE BY SUBJECT</span>
              <h3>
                Find your
                <br />
                tutor now.
              </h3>
              <p>
                Browse example profiles to compare subjects, teaching styles,
                and rates.
              </p>
              <span className="path-bottom">
                <strong>Explore tutors</strong>
              </span>
            </Link>
            <Link className="path-card path-card-dark" href="/request">
              <span className="path-icon" aria-hidden="true">
                ✳
              </span>
              <span className="path-kicker">START WITH A TOPIC</span>
              <h3>
                Tell us what
                <br />
                you need.
              </h3>
              <p>
                Describe the topic, your goal, and budget. Save a draft to
                revisit later.
              </p>
              <span className="path-bottom">
                <strong>Draft a request</strong>
              </span>
            </Link>
          </div>
        </section>

        <section className="subjects-section">
          <div className="shell">
            <div className="section-heading subjects-heading">
              <div>
                <p className="eyebrow">
                  <span className="eyebrow-line" /> Start with a subject
                </p>
                <h2>
                  Browse by <em>subject.</em>
                </h2>
              </div>
              <p>Find examples for school, college, and university.</p>
            </div>
            <div className="subject-grid">
              {subjects.map((subject) => (
                <Link
                  href={`/explore?subject=${encodeURIComponent(subject.name)}`}
                  className={`subject-card ${subject.className}`}
                  key={subject.name}
                >
                  <SubjectMark subject={subject.name} />
                  <div>
                    <h3>{subject.name}</h3>
                    <p>{subject.detail}</p>
                  </div>
                </Link>
              ))}
            </div>
            <p className="subject-footnote">
              Subject availability depends on approved tutors in your area of
              study.
            </p>
          </div>
        </section>

        <PricingLab />

        <section className="trust-section shell">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" /> Built around the lesson
            </p>
            <h2>
              Good questions deserve
              <br />
              <em>thoughtful answers.</em>
            </h2>
          </div>
          <div className="trust-list">
            <div>
              <div>
                <h3>Know who you’re learning with</h3>
                <p>
                  Example profiles show subjects, languages, and rates. Tutor
                  approval will be part of booking.
                </p>
              </div>
            </div>
            <div>
              <div>
                <h3>Keep the price clear</h3>
                <p>
                  The pricing examples explain the lesson cost and how the
                  proposed commission is shared.
                </p>
              </div>
            </div>
            <div>
              <div>
                <h3>Make room for every learner</h3>
                <p>
                  School, college and university learners can find support
                  suited to their level. Guardians will manage bookings for
                  younger learners.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="shell closing-inner">
            <span className="closing-overline">BEGIN WITH WHAT YOU NEED</span>
            <h2>
              One good explanation
              <br />
              can take you <em>further.</em>
            </h2>
            <div>
              <Link className="button button-dark" href="/explore">
                Explore tutors
              </Link>
              <Link className="closing-link" href="/request">
                Draft a request
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
