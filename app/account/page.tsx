import Link from "next/link";
import type { Metadata } from "next";
import { AccountShell } from "@/components/AccountShell";
import { requireAccount } from "@/lib/accounts/server";
import { createLearningRequest, sendTutorApplication } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account | Skill Swapper",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "admin-required": "This account does not have administrator access.",
  "email-confirmed": "Your email address is confirmed.",
  "invalid-application": "Enter a subject and at least 20 characters about your teaching experience.",
  "application-failed": "Could not submit this application. Check whether you’ve already applied.",
  "application-sent": "Your application is awaiting review.",
  "invalid-request": "Check your topic, learning goal, duration, and budget.",
  "request-failed": "Your request could not be saved. Please try again.",
  "request-saved": "Your private learning request was saved.",
};

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { client, user } = await requireAccount();
  const { notice } = await searchParams;
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null;
  const [profile, admin] = await Promise.all([
    client.from("marketplace_profiles").select("role").eq("id", user.id).maybeSingle(),
    client.rpc("is_marketplace_admin"),
  ]);
  const role = profile.data?.role;

  const [requests, application] = await Promise.all([
    role === "learner"
      ? client.from("marketplace_learning_requests").select("id,subject,topic,goal,duration_minutes,budget_pkr")
        .order("created_at", { ascending: false }).limit(30)
      : Promise.resolve({ data: null, error: null }),
    role === "tutor"
      ? client.from("marketplace_tutor_applications").select("subject,introduction,status").eq("user_id", user.id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  return (
    <AccountShell title="Your Skill Swapper account" description={user.email ?? "Verified account"}>
      <div className="account-actions">
        <Link className="button button-dark" href={role==="tutor"?"/lab/studio/":"/lab/"}>{role==="tutor"?"Teacher Studio":"My learning lab"} →</Link>
        <Link className="text-link" href="/questions/?sort=mine">My questions and answers</Link><Link className="text-link" href="/lab/passport/">Skill Passport</Link>
        <Link className="text-link" href="/lab/rooms/">Live practice</Link>
      </div>
      {message && <p className="pilot-notice" role="status">{message}</p>}
      {admin.data === true && <Link className="button button-dark" href="/takeoveradmin/">Open admin dashboard</Link>}
      {(!role || requests.error || application.error) && (
        <p className="pilot-notice" role="alert">Your account data could not be loaded. Check the database setup and try again.</p>
      )}
      {role === "learner" && !requests.error && (
        <div className="pilot-workspace-grid">
          <section className="pilot-panel">
            <h2>New learning request</h2>
            <form className="pilot-form" action={createLearningRequest}>
              <label>Subject<input name="subject" required minLength={2} maxLength={80} /></label>
              <label>Topic<input name="topic" required minLength={3} maxLength={100} /></label>
              <label>What do you want to learn?<textarea name="goal" required minLength={10} maxLength={600} rows={4} /></label>
              <label>Lesson length
                <select name="duration" defaultValue="30"><option>15</option><option>30</option><option>60</option></select>
              </label>
              <label>Budget in PKR<input type="number" name="budget" required min={1} max={100000} step={1} /></label>
              <button className="button button-dark" type="submit">Save request</button>
            </form>
          </section>
          <section className="pilot-panel">
            <h2>Your private requests</h2>
            <p>Saved to your account. Tutor offers and booking will be added separately.</p>
            {requests.data?.length ? requests.data.map((request) => (
              <article className="pilot-row" key={request.id}>
                <h3>{request.topic}</h3>
                <p>{request.subject} · {request.duration_minutes} min · PKR {request.budget_pkr}</p>
                <p>{request.goal}</p>
              </article>
            )) : <p>No requests saved yet.</p>}
          </section>
        </div>
      )}
      {role === "tutor" && !application.error && (
        <div className="pilot-workspace-grid">
          <section className="pilot-panel">
            <h2>Tutor application</h2>
            {application.data ? (
              <article className="pilot-row">
                <div className="pilot-row-head"><h3>{application.data.subject}</h3><span className="pilot-badge">{application.data.status}</span></div>
                <p>{application.data.introduction}</p>
              </article>
            ) : (
              <form className="pilot-form" action={sendTutorApplication}>
                <label>Teaching subject<input name="subject" required minLength={2} maxLength={80} /></label>
                <label>Teaching experience<textarea name="introduction" required minLength={20} maxLength={800} rows={5} /></label>
                <button className="button button-dark" type="submit">Submit application</button>
              </form>
            )}
          </section>
        </div>
      )}
    </AccountShell>
  );
}
