import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { PricingLab } from "@/components/PricingLab";

const subjects = [
  {
    name: "Mathematics",
    detail: "Make the method make sense.",
    code: "01",
    className: "subject-maths",
  },
  {
    name: "Programming",
    detail: "Get unstuck, then build on.",
    code: "02",
    className: "subject-code",
  },
  {
    name: "English",
    detail: "Find your words and your voice.",
    code: "03",
    className: "subject-english",
  },
  {
    name: "Science",
    detail: "Turn a question into clarity.",
    code: "04",
    className: "subject-science",
  },
];

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero">
          <div className="hero-grid shell">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" /> The right help, right when it
                clicks
              </p>
              <h1>
                Learning gets
                <br />
                <span className="hero-emphasis">better</span> together
                <span className="hero-period">.</span>
              </h1>
              <p className="hero-description">
                Stuck on one topic? Meet a tutor who can explain it your way.
                Book a focused live lesson or tell us what you need and compare
                offers.
              </p>
              <div className="hero-actions">
                <Link className="button button-accent" href="/explore">
                  Explore tutors
                </Link>
                <Link className="text-link" href="/request">
                  Post a learning request <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <div className="hero-meta">
                <span>School · College · University</span>
                <span>Live lessons · Pakistan</span>
              </div>
            </div>
            <div
              className="hero-art"
              aria-label="An abstract graphic of two learning paths meeting at a point"
            >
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

        <section className="ticker" aria-label="How Skill Swapper works">
          <div className="shell ticker-inner">
            <span>ONE TOPIC AT A TIME</span>
            <span className="ticker-star">✳</span>
            <span>YOUR SCHEDULE</span>
            <span className="ticker-star">✳</span>
            <span>A REAL PERSON TO ASK</span>
          </div>
        </section>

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
              Choose the route that fits your moment. Both lead to a live
              conversation with a tutor.
            </p>
          </div>
          <div className="path-grid">
            <Link className="path-card path-card-light" href="/explore">
              <span className="path-icon" aria-hidden="true">
                ◎
              </span>
              <span className="path-kicker">WHEN YOU KNOW WHO YOU WANT</span>
              <h3>
                Find your
                <br />
                tutor now.
              </h3>
              <p>
                Explore subjects, compare teaching styles and rates, then choose
                a time that works.
              </p>
              <span className="path-bottom">
                <strong>Explore tutors</strong>
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
            <Link className="path-card path-card-dark" href="/request">
              <span className="path-icon" aria-hidden="true">
                ✳
              </span>
              <span className="path-kicker">
                WHEN YOUR QUESTION COMES FIRST
              </span>
              <h3>
                Tell us what
                <br />
                you need.
              </h3>
              <p>
                Describe the exact topic, your goal and budget. Tutors can
                respond with an offer.
              </p>
              <span className="path-bottom">
                <strong>Post a request</strong>
                <span aria-hidden="true">↗</span>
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
                  A little help can
                  <br />
                  <em>change everything.</em>
                </h2>
              </div>
              <p>
                From the first confusing step to the final answer, get help that
                meets you where you are.
              </p>
            </div>
            <div className="subject-grid">
              {subjects.map((subject) => (
                <Link
                  href="/explore"
                  className={`subject-card ${subject.className}`}
                  key={subject.name}
                >
                  <span>{subject.code} / SUBJECT</span>
                  <div>
                    <h3>{subject.name}</h3>
                    <p>{subject.detail}</p>
                  </div>
                  <span className="subject-open" aria-hidden="true">
                    ↗
                  </span>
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
              <span>01</span>
              <div>
                <h3>Know who you’re learning with</h3>
                <p>
                  See a tutor’s subjects, rates and review history before
                  choosing a lesson.
                </p>
              </div>
            </div>
            <div>
              <span>02</span>
              <div>
                <h3>Keep the price clear</h3>
                <p>
                  Review the total and cancellation terms before you confirm a
                  booking.
                </p>
              </div>
            </div>
            <div>
              <span>03</span>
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
                Post a request
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
