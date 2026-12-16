import Link from "next/link";
import type { Metadata } from "next";
import { PilotLayout } from "@/components/PilotLayout";
import { currentRole, localAccountsReady } from "@/lib/pilot-auth";
import {
  pilotDb, reportCategories, type Booking, type Report, type Review,
} from "@/lib/pilot-db";
import { signIn, simulatePayment, submitReport, submitReview } from "./actions";

export const metadata: Metadata = {
  title: "Local pilot | Skill Swapper",
  robots: { index: false, follow: false },
};

const messages: Record<string, string> = {
  "admin-required": "Sign in with the Admin account to open /takeoveradmin/.",
  "sign-in-failed": "Sign-in failed. Check your local password or wait before retrying.",
  "invalid-report": "Choose a booking and category, then write a report of 10 to 700 characters.",
  "duplicate-report": "This report is already in the queue.",
  "report-sent": "Report sent to the admin queue.",
  "invalid-review": "A review requires a completed lesson and can be submitted once.",
  "review-sent": "Review submitted.",
  "payment-success": "Simulated payment captured and booking confirmed.",
  "payment-failure": "Simulated payment failed. You can retry the booking.",
  "payment-unavailable": "This booking can’t take that test payment.",
};

export default async function PilotPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const role = await currentRole();
  const notice = (await searchParams).notice;
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : "";
  if (!role) {
    return (
      <PilotLayout title="Local account access" description="Use one of your generated test accounts to try the pilot workflow.">
        {message && <p className="pilot-notice" role="status">{message}</p>}
        {localAccountsReady() ? (
          <section className="pilot-panel pilot-login">
            <form className="pilot-form" action={signIn}>
              <label>Account
                <select name="role" defaultValue={notice === "admin-required" ? "admin" : "learner"}>
                  <option value="learner">Learner</option>
                  <option value="tutor">Tutor</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label>Local password
                <input type="password" name="password" maxLength={128} required autoComplete="current-password" />
              </label>
              <button className="button button-dark" type="submit">Sign in</button>
            </form>
          </section>
        ) : (
          <p className="pilot-notice">Run <code>npm run setup:local</code> in the project folder, then restart the server.</p>
        )}
      </PilotLayout>
    );
  }

  if (role === "admin") {
    return (
      <PilotLayout title="Local account access" role={role} description="You’re signed in as the local administrator.">
        <Link className="button button-dark" href="/takeoveradmin/">Open admin dashboard</Link>
      </PilotLayout>
    );
  }

  const workspaceMessage = notice === "admin-required"
    ? "You’re signed in to the learner or tutor workspace. Sign out, then choose Admin and enter your Admin password."
    : message;
  const db = pilotDb();
  const bookings = db.prepare("SELECT * FROM bookings ORDER BY id").all() as Booking[];
  const reports = db.prepare("SELECT * FROM reports WHERE author = ? ORDER BY id DESC").all(role) as Report[];
  const reviews = db.prepare("SELECT * FROM reviews ORDER BY id DESC").all() as Review[];
  const reviewed = new Set(reviews.map((review) => review.booking_id));
  const reviewable = bookings.filter((booking) => booking.status === "Completed" && !reviewed.has(booking.id));

  return (
    <PilotLayout
      title={role === "learner" ? "Learner workspace" : "Tutor workspace"}
      role={role}
      description="Use the sample lessons to try reports and reviews. All payments here are simulated."
    >
      {workspaceMessage && <p className="pilot-notice" role="status">{workspaceMessage}</p>}
      <Link href={role==="tutor"?"/lab/studio/":"/lab/"} className="button button-dark">{role==="tutor"?"Open Teacher Studio":"Open learning lab"} →</Link>
      <Link href="/questions/" className="button">Community questions</Link><div className="pilot-workspace-grid">
        <section className="pilot-panel">
          <h2>Sample bookings</h2>
          <div className="pilot-list">
            {bookings.map((booking) => (
              <article className="pilot-row" key={booking.id}>
                <div className="pilot-row-head">
                  <h3>{booking.topic}</h3>
                  <span className="pilot-badge">{booking.status}</span>
                </div>
                <p>{booking.id} · PKR {booking.price} · Payment {booking.payment.toLowerCase()}</p>
                {role === "learner" && booking.status === "Awaiting payment" && (
                  <form className="pilot-inline" action={simulatePayment}>
                    <input type="hidden" name="booking" value={booking.id} />
                    <button type="submit" name="outcome" value="success">Simulate successful payment</button>
                    {booking.payment !== "Failed" && (
                      <button type="submit" name="outcome" value="failure">Simulate failed payment</button>
                    )}
                  </form>
                )}
              </article>
            ))}
          </div>
        </section>
        <section className="pilot-panel">
          <h2>Report a problem</h2>
          <form className="pilot-form" action={submitReport}>
            <label>Booking to report
              <select name="booking" required>
                {bookings.map((booking) => <option key={booking.id} value={booking.id}>{booking.id} · {booking.topic}</option>)}
              </select>
            </label>
            <label>Category
              <select name="category" required>
                {reportCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label>What happened?
              <textarea name="details" required minLength={10} maxLength={700} rows={4} />
            </label>
            <button className="button button-dark" type="submit">Send report</button>
          </form>
        </section>
        <section className="pilot-panel">
          <h2>Your reports</h2>
          {reports.length ? (
            <ul className="pilot-list">
              {reports.map((report) => (
                <li className="pilot-row" key={report.id}>
                  <div className="pilot-row-head"><h3>{report.category}</h3><span className="pilot-badge">{report.status}</span></div>
                  <p>{report.booking_id} · Report #{report.id}</p>
                  <p>{report.details}</p>
                </li>
              ))}
            </ul>
          ) : <p>No reports submitted.</p>}
        </section>
        <section className="pilot-panel">
          <h2>Lesson reviews</h2>
          {role === "learner" && reviewable.length > 0 && (
            <form className="pilot-form" action={submitReview}>
              <label>Completed lesson
                <select name="booking" required>
                  {reviewable.map((booking) => <option key={booking.id} value={booking.id}>{booking.id} · {booking.topic}</option>)}
                </select>
              </label>
              <label>Rating
                <select name="stars" required defaultValue="">
                  <option value="" disabled>Choose a rating</option>
                  {[5, 4, 3, 2, 1].map((stars) => <option key={stars} value={stars}>{stars} / 5</option>)}
                </select>
              </label>
              <label>Review (optional)<textarea name="details" maxLength={500} rows={3} /></label>
              <button className="button button-dark" type="submit">Post review</button>
            </form>
          )}
          <ul className="pilot-list">
            {reviews.filter((review) => !review.hidden).map((review) => (
              <li className="pilot-row" key={review.id}>
                <h3>{review.stars} / 5 · {review.booking_id}</h3>
                <p>{review.details || "Rating only"}</p>
              </li>
            ))}
          </ul>
          {reviews.every((review) => review.hidden) && <p>No visible reviews yet.</p>}
        </section>
      </div>
    </PilotLayout>
  );
}
