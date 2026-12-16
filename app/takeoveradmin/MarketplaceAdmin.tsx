import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountShell } from "@/components/AccountShell";
import { requireMarketplaceAdmin } from "@/lib/accounts/server";
import { decideTutorApplication } from "@/app/account/actions";

export async function MarketplaceAdmin({ notice }: { notice?: string }) {
  const { client, user } = await requireMarketplaceAdmin();
  const level = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (level.error || level.data.currentLevel !== "aal2" || level.data.nextLevel !== "aal2") {
    redirect("/account/security/");
  }

  const [applications, audit] = await Promise.all([
    client.from("marketplace_tutor_applications").select("user_id,subject,introduction,status")
      .order("submitted_at", { ascending: false }).limit(100),
    client.from("marketplace_admin_audit").select("id,applicant_id,decision,note,created_at")
      .order("created_at", { ascending: false }).limit(30),
  ]);

  return (
    <AccountShell title="Marketplace admin" description="Review tutor applications and see the decisions recorded by administrators.">
      {notice === "independent-review" && <p className="pilot-notice" role="alert">Another administrator must review your application.</p>}
      {notice === "decision-saved" && <p className="pilot-notice" role="status">Application decision recorded.</p>}
      {notice === "invalid-decision" && <p className="pilot-notice" role="alert">Choose a decision and add a reason of 5 to 300 characters.</p>}
      {notice === "decision-failed" && <p className="pilot-notice" role="alert">Could not save the decision. Check whether another admin already reviewed it.</p>}
      <div className="account-actions"><Link className="button button-dark" href="/takeoveradmin/questions/">Review questions and answers</Link><Link className="text-link" href="/lab/review/">Review lessons and projects →</Link></div>
      <div className="pilot-workspace-grid">
        <section className="pilot-panel">
          <h2>Tutor applications</h2>
          {applications.error && <p role="alert">Could not load applications.</p>}
          {applications.data?.length === 0 && <p>No applications yet.</p>}
          {applications.data?.map((application) => (
            <article className="pilot-row" key={application.user_id}>
              <div className="pilot-row-head"><h3>{application.subject}</h3><span className="pilot-badge">{application.status}</span></div>
              <p>{application.introduction}</p>
              <p className="pilot-reference">Applicant {application.user_id}</p>
              {application.status === "pending" && application.user_id === user.id && <p>Another administrator must review your application.</p>}
              {application.status === "pending" && application.user_id !== user.id && (
                <form className="pilot-form" action={decideTutorApplication}>
                  <input type="hidden" name="user_id" value={application.user_id} />
                  <label>Decision
                    <select name="decision" required defaultValue="">
                      <option value="" disabled>Select an action</option>
                      <option value="approved">Approve</option>
                      <option value="declined">Decline</option>
                    </select>
                  </label>
                  <label>Reason<textarea name="note" required minLength={5} maxLength={300} rows={2} /></label>
                  <button type="submit" className="button button-dark">Record decision</button>
                </form>
              )}
            </article>
          ))}
        </section>
        <section className="pilot-panel">
          <h2>Recent decisions</h2>
          {audit.error && <p role="alert">Could not load the audit log.</p>}
          {audit.data?.length === 0 && <p>No decisions recorded.</p>}
          {audit.data?.map((entry) => (
            <article className="pilot-row" key={entry.id}>
              <h3>Application {entry.decision}</h3>
              <p>{entry.note}</p>
              <p className="pilot-reference">{entry.applicant_id} · {entry.created_at}</p>
            </article>
          ))}
        </section>
      </div>
    </AccountShell>
  );
}
