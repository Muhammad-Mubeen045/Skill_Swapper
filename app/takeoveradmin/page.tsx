import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { accountConfig } from "@/lib/accounts/config";
import { MarketplaceAdmin } from "./MarketplaceAdmin";
import { PilotLayout } from "@/components/PilotLayout";
import { moderateReport, moderateReview, reviewFlag } from "@/app/pilot/actions";
import { currentRole } from "@/lib/pilot-auth";
import {
  pilotDb, reportStates, type Booking, type Report, type Flag, type Review, type Activity,
} from "@/lib/pilot-db";

export const metadata: Metadata = {
  title: "Admin dashboard | Skill Swapper",
  robots: { index: false, follow: false },
};

const messages: Record<string, string> = {
  "report-updated": "Report updated. The change is recorded in activity.",
  "review-updated": "Review visibility updated.",
  "flag-reviewed": "Mismatch acknowledged. The underlying payment record still needs reconciliation.",
  "no-change": "This record is already in that state or changed since you opened it. Review the current status.",
  "invalid-change": "Enter a reason of 5 to 300 characters and select a valid action.",
};

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  if (accountConfig()) return <MarketplaceAdmin notice={notice} />;

  const role = await currentRole();
  if (role !== "admin") redirect("/pilot/?notice=admin-required");
  const db = pilotDb();
  const reports = db.prepare(`
    SELECT * FROM reports
    ORDER BY status = 'Resolved', category <> 'Conduct or safety', id DESC
  `).all() as Report[];
  const reviews = db.prepare("SELECT * FROM reviews ORDER BY id DESC").all() as Review[];
  const flags = db.prepare(`
    SELECT f.*, n.note FROM payment_flags f LEFT JOIN flag_notes n ON n.id = f.id
    ORDER BY n.note IS NOT NULL, f.booking_id
  `).all() as Flag[];
  const bookings = db.prepare("SELECT * FROM bookings ORDER BY id").all() as Booking[];
  const events = db.prepare("SELECT * FROM activity ORDER BY id DESC LIMIT 100").all() as Activity[];
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : "";
  const metrics = [
    { id: "reports", label: "Active reports", count: reports.filter((report) => report.status !== "Resolved").length },
    { id: "mismatches", label: "Unreviewed mismatches", count: flags.filter((flag) => !flag.note).length },
    { id: "reviews", label: "Visible reviews", count: reviews.filter((review) => !review.hidden).length },
    { id: "bookings", label: "Sample bookings", count: bookings.length },
  ];

  return (
    <PilotLayout title="Admin dashboard" role={role} description="Review incoming cases, inspect payment mismatches, and audit changes made in the local pilot.">
      {message && <p className="pilot-notice" role="status">{message}</p>}
      <nav aria-label="Dashboard sections" className="pilot-metrics">
        {metrics.map((item) => (
          <a href={`#${item.id}`} key={item.id}>
            <strong>{item.count}</strong>
            <span>{item.label}</span>
          </a>
        ))}
        <a href="#activity"><strong>Log</strong><span>Recent activity</span></a>
      </nav>

      <div className="account-actions"><Link className="button button-dark" href="/takeoveradmin/questions/">Review questions and answers</Link><Link className="text-link" href="/lab/review/">Review lessons and projects →</Link></div>
      <div className="pilot-workspace-grid">
        <section className="pilot-panel" id="reports">
          <h2>Student and tutor reports</h2>
          {reports.length === 0 && <p>No reports in the queue.</p>}
          {reports.map((report) => (
            <article className="pilot-row" key={report.id}>
              <div className="pilot-row-head">
                <h3>#{report.id} · {report.category}</h3>
                <span className="pilot-badge">{report.status}</span>
              </div>
              <p>{report.booking_id} · Submitted by {report.author}</p>
              <p>{report.details}</p>
              <details className="pilot-details">
                <summary>Update report #{report.id}</summary>
                <form className="pilot-form" action={moderateReport}>
                  <input type="hidden" name="id" value={report.id} />
                  <input type="hidden" name="previous" value={report.status} />
                  <label>Status
                    <select name="status" defaultValue={report.status}>
                      {reportStates.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </label>
                  <label>Decision note<textarea name="note" required minLength={5} maxLength={300} rows={2} /></label>
                  <button type="submit" className="button button-dark">Save decision</button>
                </form>
              </details>
            </article>
          ))}
        </section>

        <section className="pilot-panel" id="mismatches">
          <h2>Flagged payment mismatches</h2>
          {flags.length === 0 && <p>No mismatches found in the payment ledger.</p>}
          {flags.map((flag) => (
            <article className="pilot-row" key={flag.id}>
              <div className="pilot-row-head">
                <h3>{flag.booking_id}</h3>
                <span className={flag.note ? "pilot-badge" : "pilot-badge pilot-warning"}>{flag.note ? "Acknowledged" : "Needs review"}</span>
              </div>
              <p>{flag.reason}</p>
              {flag.note ? <p><strong>Reviewer note</strong> · {flag.note}</p> : (
                <details className="pilot-details">
                  <summary>Acknowledge mismatch</summary>
                  <form className="pilot-form" action={reviewFlag}>
                    <input type="hidden" name="id" value={flag.id} />
                    <label>Investigation note<textarea name="note" required minLength={5} maxLength={300} rows={2} /></label>
                    <button type="submit" className="button button-dark">Record acknowledgment</button>
                  </form>
                </details>
              )}
            </article>
          ))}
        </section>

        <section className="pilot-panel" id="reviews">
          <h2>Review moderation</h2>
          {reviews.length === 0 && <p>No reviews submitted.</p>}
          {reviews.map((review) => (
            <article className="pilot-row" key={review.id}>
              <div className="pilot-row-head">
                <h3>Review #{review.id} · {review.stars} / 5</h3>
                <span className="pilot-badge">{review.hidden ? "Hidden" : "Visible"}</span>
              </div>
              <p>{review.booking_id}</p>
              <p>{review.details || "Rating only"}</p>
              <details className="pilot-details">
                <summary>{review.hidden ? "Restore" : "Hide"} review #{review.id}</summary>
                <form className="pilot-form" action={moderateReview}>
                  <input type="hidden" name="id" value={review.id} />
                  <input type="hidden" name="visibility" value={review.hidden ? "restore" : "hide"} />
                  <label>Moderation reason<textarea name="note" required minLength={5} maxLength={300} rows={2} /></label>
                  <button type="submit" className="button button-dark">{review.hidden ? "Restore review" : "Hide review"}</button>
                </form>
              </details>
            </article>
          ))}
        </section>

        <section className="pilot-panel" id="bookings">
          <h2>Simulated payment ledger</h2>
          <div className="pilot-list">
            {bookings.map((booking) => (
              <article className="pilot-row" key={booking.id}>
                <div className="pilot-row-head">
                  <h3>{booking.id} · {booking.topic}</h3>
                  <span className="pilot-badge">{booking.payment}</span>
                </div>
                <p>{booking.status} · PKR {booking.price} due · PKR {booking.captured} recorded</p>
                {booking.reference && <p className="pilot-reference">{booking.reference}</p>}
              </article>
            ))}
          </div>
        </section>
      </div>

      <section id="activity" className="pilot-panel pilot-audit">
        <h2>Recent activity</h2>
        <p>Last 100 recorded pilot events. Times shown in UTC.</p>
        <ul className="pilot-list">
          {events.map((activity) => (
            <li className="pilot-row" key={activity.id}>
              <div className="pilot-row-head"><h3>{activity.event}</h3><span className="pilot-badge">{activity.actor}</span></div>
              <p><time dateTime={activity.created_at.replace(" ", "T") + "Z"}>{activity.created_at}</time> · {activity.subject}</p>
              {activity.detail && <p>{activity.detail}</p>}
            </li>
          ))}
        </ul>
      </section>
    </PilotLayout>
  );
}
