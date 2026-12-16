import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { PricingLab } from "@/components/PricingLab";
import { SubjectMark } from "@/components/SubjectMark";

import { HomeLessons } from "@/components/pip/HomeLessons";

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
        <HomeLessons />

        <section className="subjects-section" id="how-it-works">
          <div className="shell">
            <div className="section-heading subjects-heading">
              <div>
                <p className="eyebrow">
                  <span className="eyebrow-line" /> How it works
                </p>
                <h2>
                  From trying it yourself
                  <br />
                  <em>to asking for help.</em>
                </h2>
              </div>
              <p>
                Experiment, explain your thinking and check Pip’s next attempt.
                Need a human? Turn any step into an editable tutor question.
              </p>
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
              Browse sample tutors by subject. Bookings and payments are still
              in development.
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
