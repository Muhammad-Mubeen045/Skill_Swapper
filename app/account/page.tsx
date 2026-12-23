import Link from "next/link";
import type { Metadata } from "next";
import { AccountShell } from "@/components/AccountShell";
import { requireAccount } from "@/lib/accounts/server";
import { subjects } from "@/lib/questions/types";
import { SubmitButton } from "@/components/SubmitButton";
import {
  changeAccountType,
  createLearningRequest,
  sendTutorApplication,
} from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account | Skill Swapper",
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  "admin-required": "This account does not have administrator access.",
  "email-confirmed": "Your email address is confirmed.",
  "account-type-review": "Your email is confirmed, but we could not finish your account type. Choose the correct account type below.",
  "role-updated": "Your account workspace has been updated.",
  "role-locked": "This account type cannot be changed after marketplace activity has started.",
  "role-failed": "We could not update your account type. Please try again later.",
  "invalid-application": "Enter a subject and at least 20 characters about your teaching experience.",
  "application-failed": "Could not submit this application. Check whether you’ve already applied.",
  "application-sent": "Your tutor profile is now awaiting review.",
  "invalid-request": "Check your topic, learning goal, duration, and budget.",
  "request-failed": "Your request could not be saved. Please try again.",
  "request-saved": "Your private learning request was saved.",
};

const applicationLabels = {
  pending: {
    label: "Under review",
    copy: "Your profile is safely submitted. You can answer community questions while the review is completed.",
  },
  approved: {
    label: "Approved tutor",
    copy: "Your teaching profile is approved. You can now build public trust through helpful explanations and live practice.",
  },
  declined: {
    label: "Review completed",
    copy: "Your tutor application was not approved. You can still participate in community discussions.",
  },
} as const;

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { client, user } = await requireAccount();
  const { notice } = await searchParams;
  const message =
    notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  const [profile, admin] = await Promise.all([
    client
      .from("marketplace_profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle(),
    client.rpc("is_marketplace_admin"),
  ]);
  const role = profile.data?.role;

  const [requests, application] = await Promise.all([
    role === "learner"
      ? client
          .from("marketplace_learning_requests")
          .select("id,subject,topic,goal,duration_minutes,budget_pkr")
          .order("created_at", { ascending: false })
          .limit(30)
      : Promise.resolve({ data: null, error: null }),
    role === "tutor"
      ? client
          .from("marketplace_tutor_applications")
          .select("subject,introduction,status")
          .eq("user_id", user.id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  const canChangeRole =
    role === "learner"
      ? !requests.error && (requests.data?.length ?? 0) === 0
      : role === "tutor"
        ? !application.error && !application.data
        : false;
  const applicationState = application.data
    ? applicationLabels[
        application.data.status as keyof typeof applicationLabels
      ]
    : null;

  return (
    <AccountShell
      title={role === "tutor" ? "Tutor workspace" : "Your learning workspace"}
      description={user.email ?? "Verified account"}
    >
      <nav className="account-actions" aria-label="Account workspace">
        <Link
          className="button button-dark"
          href={role === "tutor" ? "/lab/studio/" : "/lab/"}
        >
          {role === "tutor" ? "Teacher Studio" : "My learning lab"} →
        </Link>
        <Link className="text-link" href={role === "tutor" ? "/questions/?sort=open" : "/questions/?sort=mine"}>
          {role === "tutor" ? "Questions to answer" : "My questions and answers"}
        </Link>
        {role === "tutor" && <Link className="text-link" href="/questions/?sort=mine">
          My contributions
        </Link>}
        <Link className="text-link" href="/lab/rooms/">
          Live practice
        </Link>
      </nav>

      {message && (
        <p className="pilot-notice" role="status">
          {message}
        </p>
      )}
      {admin.data === true && (
        <Link className="button button-dark" href="/takeoveradmin/">
          Open admin dashboard
        </Link>
      )}
      {(profile.error || requests.error || application.error) && (
        <p className="pilot-notice" role="alert">
          Your account data could not be loaded. Please try again later.
        </p>
      )}
      {!role && !profile.error && <section className="pilot-panel">
        <h2>Complete your account</h2>
        <p>Choose the workspace that matches how you want to use Skill Swapper.</p>
        <form className="pilot-form" action={changeAccountType}>
          <label>Account type<select name="role" required><option value="learner">Learner</option><option value="tutor">Tutor</option></select></label>
          <SubmitButton>Continue</SubmitButton>
        </form>
      </section>}

      {role && (
        <section className="account-role-bar" aria-label="Account type">
          <div>
            <span>ACCOUNT TYPE</span>
            <strong>{role === "tutor" ? "Tutor" : "Learner"}</strong>
            <p>
              {role === "tutor"
                ? "Teach, answer questions and build a trusted subject profile."
                : "Ask questions, request lessons and track your learning."}
            </p>
          </div>
          {canChangeRole && (
            <form action={changeAccountType}>
              <input
                type="hidden"
                name="role"
                value={role === "tutor" ? "learner" : "tutor"}
              />
              <button className="account-role-switch" type="submit">
                Wrong workspace? Switch to {role === "tutor" ? "learner" : "tutor"}
              </button>
            </form>
          )}
        </section>
      )}

      {role === "learner" && !requests.error && (
        <div className="pilot-workspace-grid">
          <section className="pilot-panel">
            <p className="account-eyebrow">PRIVATE REQUEST</p>
            <h2>Plan your next lesson</h2>
            <p>Tell a tutor exactly where you are stuck and what a useful session should achieve.</p>
            <form className="pilot-form" action={createLearningRequest}>
              <label>
                Subject
                <input name="subject" required minLength={2} maxLength={80} />
              </label>
              <label>
                Topic
                <input name="topic" required minLength={3} maxLength={100} />
              </label>
              <label>
                Learning outcome
                <textarea
                  name="goal"
                  required
                  minLength={10}
                  maxLength={600}
                  rows={4}
                  placeholder="By the end of the lesson, I want to be able to…"
                />
              </label>
              <label>
                Lesson length
                <select name="duration" defaultValue="30">
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
              </label>
              <label>
                Budget in PKR
                <input
                  type="number"
                  name="budget"
                  required
                  min={1}
                  max={100000}
                  step={1}
                />
              </label>
              <SubmitButton>Save request</SubmitButton>
            </form>
          </section>
          <section className="pilot-panel">
            <p className="account-eyebrow">YOUR REQUESTS</p>
            <h2>Learning briefs</h2>
            <p>Only you can see these saved requests. They do not create a booking or process payment.</p>
            {requests.data?.length ? (
              requests.data.map((request) => (
                <article className="pilot-row" key={request.id}>
                  <h3>{request.topic}</h3>
                  <p>
                    {request.subject} · {request.duration_minutes} min · PKR{" "}
                    {request.budget_pkr}
                  </p>
                  <p>{request.goal}</p>
                </article>
              ))
            ) : (
              <p className="account-empty">No learning brief yet. Your first saved request will appear here.</p>
            )}
          </section>
        </div>
      )}

      {role === "tutor" && !application.error && (
        <>
          <div className="tutor-workspace-grid">
            <section className="pilot-panel tutor-profile-panel">
              <div className="tutor-panel-heading">
                <div>
                  <p className="account-eyebrow">TUTOR PROFILE</p>
                  <h2>
                    {application.data
                      ? applicationState?.label
                      : "Introduce your teaching"}
                  </h2>
                </div>
                {application.data && (
                  <span className={"tutor-status tutor-status-" + application.data.status}>
                    {applicationState?.label}
                  </span>
                )}
              </div>

              {application.data ? (
                <>
                  <p>{applicationState?.copy}</p>
                  <article className="tutor-application-summary">
                    <span>SUBJECT FOCUS</span>
                    <h3>{application.data.subject}</h3>
                    <p>{application.data.introduction}</p>
                  </article>
                </>
              ) : (
                <>
                  <p>
                    A clear subject focus and a specific explanation of your
                    experience help learners and reviewers understand how you teach.
                  </p>
                  <form className="pilot-form tutor-application-form" action={sendTutorApplication}>
                    <label>
                      Primary teaching subject
                      <select name="subject" required defaultValue="">
                        <option value="" disabled>
                          Select your strongest subject
                        </option>
                        {subjects.map((subject) => (
                          <option key={subject} value={subject}>
                            {subject}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Teaching approach and experience
                      <textarea
                        name="introduction"
                        required
                        minLength={20}
                        maxLength={800}
                        rows={7}
                        placeholder="Describe who you teach, how you explain difficult ideas, and one result you are proud of."
                      />
                    </label>
                    <p className="field-guidance">
                      Do not include a phone number, email address or external payment details.
                    </p>
                    <SubmitButton>Submit tutor profile</SubmitButton>
                  </form>
                </>
              )}
            </section>

            <aside className="tutor-side-column" aria-label="Tutor tools">
              <section className="pilot-panel">
                <p className="account-eyebrow">TEACHING DESK</p>
                <h2>Teaching tools</h2>
                <div className="tutor-action-list">
                  <Link href="/questions/?sort=open">
                    <span>01</span>
                    <div>
                      <strong>Answer an open question</strong>
                      <small>Show how you think, not just the final answer.</small>
                    </div>
                    <b aria-hidden="true">↗</b>
                  </Link>
                  <Link href="/lab/studio/">
                    <span>02</span>
                    <div>
                      <strong>Open Teacher Studio</strong>
                      <small>Prepare explanations and practice material.</small>
                    </div>
                    <b aria-hidden="true">↗</b>
                  </Link>
                  <Link href="/lab/rooms/">
                    <span>03</span>
                    <div>
                      <strong>Enter live practice</strong>
                      <small>Use focused rooms for short teaching sessions.</small>
                    </div>
                    <b aria-hidden="true">↗</b>
                  </Link>
                </div>
              </section>

              <section className="pilot-panel tutor-readiness">
                <p className="account-eyebrow">READINESS</p>
                <h2>Before your first lesson</h2>
                <ul>
                  <li className="done"><span>✓</span>Email verified</li>
                  <li className={application.data ? "done" : ""}>
                    <span>{application.data ? "✓" : "2"}</span>Tutor profile submitted
                  </li>
                  <li className={application.data?.status === "approved" ? "done" : ""}>
                    <span>{application.data?.status === "approved" ? "✓" : "3"}</span>Trust review completed
                  </li>
                </ul>
              </section>
            </aside>
          </div>

          <section className="tutor-community-callout">
            <div>
              <h2>Help learners understand difficult topics</h2>
              <p>
                Thoughtful answers build a visible teaching record. Choose one
                unanswered question and make the difficult part feel simple.
              </p>
            </div>
            <Link className="button button-dark" href="/questions/?sort=open">
              Browse unanswered questions
            </Link>
          </section>
        </>
      )}
    </AccountShell>
  );
}

