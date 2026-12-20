# Skill Swapper

Teach Pip a topic, try a different explanation, then see what you can still solve two days later. Run locally with sample accounts or connect a Supabase development project. Use Node.js 22.13 or newer. Stop any older server with Ctrl+C before switching modes.

## Find a subject

[Subjects](http://localhost:3000/subjects/) groups ten lessons into six disciplines. Search by topic or study level, open a subject for its learning goals, or follow its question link. Try [break-even analysis](http://localhost:3000/teach/breakeven/) and [grouping with space](http://localhost:3000/teach/proximity/) to unlock two more café tools. Other topics can still be posted under **Other**.

## Community questions

Anyone can read published questions and answers at [Questions](http://localhost:3000/questions/). A verified account is required to contribute. Private lesson requests, tutor applications and practice notes are never imported. Approved tutors appear under a public alias in [Explore tutors](http://localhost:3000/explore/) only when they have published answers.

1. As Learner, open [Ask a question](http://localhost:3000/questions/ask/). Choose **Open challenge** to give readers two competing predictions. New posts remain private to the author and independent reviewers until approved. **My posts** shows their status.
2. As Admin, visit [Question review](http://localhost:3000/takeoveradmin/questions/). Check the reasoning and look for sensitive details or abuse. Approve or decline. Moderators cannot decide their own posts. A connected admin needs a verified account and MFA.
3. As Tutor, choose one prediction and post an explanation, counterexample or experiment. Have an admin review that answer. Sign out to verify the public view. A contributor can withdraw their own posts. Withdrawing a question removes its discussion from all public lists.
4. As the question author, accept the most helpful answer. Use **Report** to flag privacy issues, abuse, spam or misleading content. Reports go to reviewers. Reviewers can dismiss a report or hide the post. Hiding a question hides its answers, including in tutor search.

Each member can vote once per post and cannot vote for themselves. Readers who make a prediction and the question author can see the distribution after three predictions. Predictions are independent of voting and cannot be changed. The local role demo has one member per role. A member-authored challenge therefore needs more distinct accounts than the demo provides to show the distribution. Try a Skill Swapper starter challenge with all three demo roles instead.

### Local and connected modes

- **Local demo** uses embedded PostgreSQL under `.pilot-data/questions-v1`. It runs the same migrations as the connected board with synthetic identities. Initial startup can take a few seconds. Use a single server and invented data only. No external database is needed for `npm run demo`.
- **Supabase** uses the public project URL, publishable key, and the current user's session. Apply [202612160005_community_questions.sql](supabase/migrations/202612160005_community_questions.sql) once after the earlier migrations, then run `npm run check:questions` for a read-only check of the guest feed. The migration creates a restricted schema, two database functions and three authored starter questions. The local demo never copies data to Supabase.
- **Moderation** is manual. Text checks and posting limits reduce spam but cannot identify every unsafe submission. Arrange coverage for reports, appeals, data retention and safeguarding before inviting students. Withdrawing and hiding are visibility controls. They do not erase records.
- **Hosting** requires a server-capable deployment and an exact HTTPS origin. The question board uses Supabase across instances. The separate Learning Lab defaults to device practice on HTTPS. To enable its shared activities on a single persistent Node host, set `SKILL_SWAPPER_LAB_DIRECTORY` to a private, pre-existing absolute directory outside the site tree with owner-only permissions (0700). Back it up and test restoration. For multi-instance or ephemeral hosting, leave this unset until the shared lab uses central storage. Never expose the local server or the demo database.

### Troubleshooting questions

Use the exact address in `SKILL_SWAPPER_ORIGIN` for Supabase. Run `npm run check:questions` to check the public feed and open a discussion without posting anything. If functions are missing, check the project and apply only the pending migrations in filename order. An unavailable database never switches to demo storage. The local role demo is separate and does not use the connected database.

If a submission is interrupted, keep the form open and check **My posts** in a second tab. Only a read can retry automatically. Questions and answers marked **In review** are private until an independent moderator approves them.

## Start the role demo

From your existing Git clone, run the following commands.

```bash
git pull --ff-only
npm ci
npm run demo
```

Open [Local account access](http://localhost:3000/pilot/) and use the temporary password printed in the terminal for each role. The server listens on 127.0.0.1. The demo leaves your Supabase settings untouched and sends no emails. Passwords change each time the server starts. Data persists for the same three sample identities, so use invented examples only. Use separate browser profiles to try several roles at once, or sign out before switching roles.

| Try it | What to do |
|---|---|
| [Learning lab](http://localhost:3000/lab/) | Choose a subject in Find my teacher. Read three explanations, pick the clearest one and see who wrote it. Sample tutors are labelled. Switch between basics, visual explanations, everyday examples, Roman Urdu and exam practice. |
| [Skill Passport](http://localhost:3000/lab/passport/) | Sign in as Learner, complete [Comparing fractions](http://localhost:3000/teach/pizza/), then return in 48 hours for a different question. A missed answer schedules a new problem one hour later. Print your practice record or save it as a PDF. |
| [Campus café](http://localhost:3000/lab/mission/) | Teach a topic in any subject to unlock its tool. Vary daily sales, adjust menu spacing, change the chai price, write a pickup sign, trace a loop or work out a delivery time. Submit an original proposal for one of four roles. When all four are approved the group can print its plan. |
| [Mistake Museum](http://localhost:3000/lab/museum/) | Correct a common mistake or submit a question, two possible answers and a short explanation. Museum questions cost no credits. |
| [Exam room](http://localhost:3000/lab/exam/) | Pick up to four topics, try a diagnostic and review your weakest topics first. Take a timed mock with different questions. The plan lasts for the current tab session. |
| [Live practice](http://localhost:3000/lab/rooms/) | Request a group lesson as Learner. As Tutor, open a room. Join as Learner, answer, then advance as Tutor. Rooms hold 12 learners for 30 minutes. An active tab updates every six seconds. These are text quizzes with no video or private chat. |
| [Teacher Studio](http://localhost:3000/lab/studio/) | Open a topic from the weekly requests and submit a lesson with a practice question. Track first answers and the first return answer after 48 hours. The first teacher challenge a learner solves before finishing that topic with Pip is the one linked to the return result. Use these figures for personal practice only. |
| [Admin](http://localhost:3000/takeoveradmin/) | Open the review desk, check the full submission and approve or decline it. A report hides the item for its reporter. Admins can dismiss reports or hide the item for everyone. A reviewer cannot approve their own work. |

### Credits and privacy

- Each account starts with two practice credits. Approval earns the author one credit. Opening a teacher’s extra challenge transfers one credit to that teacher once. Reopening is free. Credits cannot be purchased, withdrawn or exchanged for cash.
- Learners can practise the built-in lessons as guests. Completion flags and the last chosen sample style are shared by people using the same browser profile. Signed-in passport records are separate per account. Typed practice explanations stay on the device. Submitted content goes to a reviewer and approved entries appear under aliases.
- The demo shows individual sample counts. Connected accounts require three requests for the weekly topic chart and three opens or returns for the corresponding outcome counts. The thresholds reduce disclosure, but do not guarantee anonymity in small groups.
- The lab stores data on the local machine in a separate SQLite file per demo or Supabase project under `.pilot-data/`. This directory includes user identifiers, answers and moderation records. Keep it private and out of Git. The demo server generates new sign-in credentials on restart. Restarting does not erase the database.
- This is a local pilot. Use a separate development project with test identities. Do not expose the dev server to the internet. Shared storage, retention and deletion policies, abuse response, verified guardian workflows and a review of production access controls are required before opening this to the public.

### Run checks

Run `npm ci --include=dev` after updating the project. The checks and tests use the local `tsx` package, so they work on Node builds without built-in TypeScript support. If an older checkout reports `ERR_NO_TYPESCRIPT`, pull the latest code and reinstall the locked dependencies. Keep your existing `.env.local`.

```bash
npm test
npm run typecheck
npm run build
```

The tests use in-memory SQLite and PostgreSQL databases and local fixtures. They do not contact Supabase or send emails. To run the original fixed local accounts on a fresh clone with no environment file, use `npm run setup:local` once, then `npm run dev`. If you already have a Supabase environment file, use `npm run demo` for the role demo.

## Try the booking simulation

1. Sign in as the learner. On booking SS-101, simulate a failed payment, then retry a successful payment. Submit a report or review the completed lesson SS-102.
2. Sign in as the tutor and submit a separate report. Each role can see its own reports. The two sample roles share the same fixture bookings.
3. Sign in as admin. Update a case with a decision note, hide or restore a review, and acknowledge one of the two payment mismatches. The payment ledger retains the mismatch so acknowledgment can be distinguished from reconciliation.
4. Check the activity log and sign back in as the learner to see the report status.

This pilot uses one generated test account per role and sample bookings. The SQLite database persists in `.pilot-data/`. It stores demo activity and moderation decisions. Keep the pilot on localhost and use sample data. The simulation collects no payment credentials and moves no money.

## Before inviting paid users

| Area | Launch requirement |
|---|---|
| Accounts | Individual accounts with verification, password recovery, admin MFA, reliable session revocation, and account-level data permissions. Test that unrelated users cannot see each other's records. |
| Tutoring | Tutor application and approval, real profiles, availability, booking and offer flows, timezone handling, atomic slot reservation, lesson links, reminders, attendance, and cancellation and no-show rules. |
| Safeguarding | For minors, build guardian-managed profiles and consent, limit contact and data exposure, and provide a staffed route for urgent reports. |
| Moderation | Assign case owners, add notifications and escalation, search across accounts, and define how to retain user reports, decisions, and audit records. |
| Payments | Approve a provider that supports the marketplace. Verify incoming payment confirmations, store amounts in paisa, and handle retry, refund, dispute, settlement and payout reconciliation. |
| Operations | Add a staging environment, HTTPS, error alerts, backups and restore tests, privacy and refund policies, and named support coverage before opening a paid pilot. |

For a low-cost start, run the full workflow locally and run an invite-only free pilot after real accounts and safeguarding are ready. Evaluate provider-approved Raast merchant payments first and compare JazzCash or easypaisa merchant checkout quotes. Ask each provider for setup and monthly fees, per-payment and fixed fees and tax, refund terms, settlement timing, and permissions and pricing for paying independent tutors. Introduce discounts through checkout codes while the team evaluates prepaid storage with a regulated provider.

## Connect real accounts on localhost

Stop the role demo. To test learner and tutor accounts with Supabase, use your existing development settings and run `npm run dev`. The lab uses the verified Supabase identity on localhost. The pilot passwords work only in demo mode.

1. Use a Supabase development project. In its SQL Editor, run any pending files in `supabase/migrations/` in filename order. After `202612150001_marketplace_accounts.sql`, run `202612150002_remove_adult_attestation.sql` and `202612150003_require_verified_email.sql` if they are pending. Then apply [202612160004_independent_tutor_review.sql](supabase/migrations/202612160004_independent_tutor_review.sql) once. This database rule prevents an admin from deciding their own tutor application, including through direct database API calls. Finally run [202612160005_community_questions.sql](supabase/migrations/202612160005_community_questions.sql) once for the public board. Pulling from GitHub does not update the hosted database.
2. Open `.env.local` in the repository root with `nano .env.local` or your preferred editor. Add the four variables from `.env.example` to the file and preserve any local pilot entries. Copy the Project URL and **publishable** key from Supabase **Connect** into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` exactly as named. Generate `ACCOUNT_RECOVERY_SECRET` with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and keep it private. Set `SKILL_SWAPPER_ORIGIN` to the exact origin you open in your browser, usually `http://localhost:3000`. In Nano, press Ctrl+O, Enter, and Ctrl+X to save and exit.
3. In Supabase **Authentication → Sign In / Providers**, allow email signup, keep **Confirm email** enabled, and keep anonymous sign-ins off. In the Email provider, choose a code length of 6 to 10 digits and set **Email OTP expiration** to 600 seconds for the test. This expiration setting also applies to password reset links. In **URL Configuration**, set **Site URL** to your app origin and allow that origin's `/account/reset/` URL. Set both code templates and keep the reset link as shown below.
4. Start `npm run dev`. In a second terminal from the repository root, run `npm run check:auth`. It checks Supabase Auth settings, the signup form, and sign-in enforcement on `/account/` and `/takeoveradmin/` without printing credentials or sending email.
5. Under **Create an account** at `/sign-in/`, choose Learner and request a code for a test address. With Mailtrap Sandbox SMTP, open the newest matching email inside the sandbox. Paste the full code, including leading zeros, into the same browser tab. Avoid opening a second request in another tab. Save a private learning request, then sign out and choose **Email me a code** to sign in again. Repeat with a second test email as a tutor to exercise applications. Accounts that already have a password can still sign in with it.

On `/sign-in/`, **Sign in** and **Create an account** indicate that the app has accepted the four settings. If you see **Sign in to demo**, make sure you saved all four values in the repository’s `.env.local` and restarted the dev server. Check the variable names against `.env.example` and remove any `NEXT_PUBLIC_` prefixes from the two Supabase names.

If the signup form still shows an age checkbox, that browser is reaching an older build. Stop the server with Ctrl+C in its terminal. From your Git clone, switch to `main` and restart after pulling the update.

```bash
git switch main && git pull --ff-only && npm ci && npm run dev -- --port 3000
```

Open [the local sign-in page](http://localhost:3000/sign-in/). The signup form asks for an account type and email, then offers **Send verification code**. Run `npm run check:auth` from a second terminal to verify the form being served at `SKILL_SWAPPER_ORIGIN`.

**Confirm sign up** and **Magic link or OTP** templates

```html
<h2>Your Skill Swapper code</h2>
<p>Enter this one-time code in Skill Swapper:</p>
<p><strong>{{ .Token }}</strong></p>
<p>If you did not request this code, you can ignore this email.</p>
```

**Reset password link**

```html
<a href="{{ .SiteURL }}/account/confirm/?type=recovery&amp;token_hash={{ .TokenHash }}">Reset password</a>
```

Supabase sends and verifies the codes. A signed HTTP-only cookie binds the pending email and a random request identifier to the browser. It expires after one hour. Code validity is determined separately by Supabase. A new request supersedes older tabs. The one-minute local resend delay supplements Supabase's send and verification limits. Check **Auth Logs** for delivery failures. Never share an OTP, SMTP password or recovery secret. The built-in sender is limited to project team addresses. For external testers, connect a transactional SMTP provider with a verified sender and check **Authentication → Rate Limits** after enabling it. See the [Supabase SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp).

### Give yourself administrator access

After verifying the email for your own test account, copy its user ID from **Authentication → Users** in Supabase. Run the following in the SQL Editor with that exact user ID.

```sql
insert into public.marketplace_admins (user_id)
values ('YOUR_VERIFIED_USER_UUID')
on conflict do nothing;
```

Visit `/takeoveradmin/` while signed in as that account. Complete the authenticator setup when asked, then review the submitted tutor application. Administrator membership and MFA are checked in the database when viewing the sensitive queue or recording a decision. The existing demo dashboard and simulated payments remain accessible in the local mode when account configuration is omitted.

### Public launch sequence

- **Verify on staging first.** Use a server-capable Next.js host and HTTPS. Set the deployed origin and the Auth Site URL to the staging address. Verify confirmation, reset, cross-account isolation, admin MFA, and deprovisioning using real delivery to test inboxes.
- **Complete real lesson operations.** Tutor availability, offers, slot reservations, lesson joining, completion, and reports and reviews linked to real bookings still need production data flows. The existing simulated workflow is for local testing.
- **Keep staging invite-only.** Before a public signup for school-age learners, add guardian permissions, child privacy handling, and reporting escalation. Set up support ownership and test backups and recovery before accepting real learner data.
- **Enable paid checkout after merchant approval.** Pilot lessons can be free. For paid sessions, pick a provider after confirming marketplace collection and tutor settlement, then test verified payments, duplicates, refunds, and disputes in its sandbox. A prepaid wallet is a separate phase.

Local build command: `npm run build`. The existing hosted mock preview does not validate these server-backed account flows.

## Teach Pip

Open the homepage and choose a lesson, or go to [Comparing fractions](http://localhost:3000/teach/pizza/). Show Pip a correction, choose the reason and check a fresh example. The hint can switch to Roman Urdu. You can practise an explanation privately during the second step. Only the selected answer is checked.

Each lesson has three final problems. Finishing a round saves a completion flag for this browser. The homepage suggests an untaught topic, and reopening a lesson from its card picks the first unfinished round. “Pass the pencil” lets you choose a round to play on the same computer or copy a link. Localhost links require a local server at the same address on the receiving device. Try “Draft a tutor question” at each step to see the different editable questions. Saving explicitly replaces any previous browser draft.

Guest practice uses authored problems with instant feedback. Signed-in progress is also saved to the local lab for the return challenge. Run the content and progress checks with Node.js 22.13 or newer.

```bash
node --import tsx --test tests/pip.test.mjs
```
