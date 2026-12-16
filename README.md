# Skill Swapper local pilot

Use Node.js 22.13 or newer. Stop any earlier Skill Swapper server with Ctrl+C, then open a terminal in this extracted project folder.

```bash
npm ci
npm run setup:local
npm run dev
```

Keep the generated passwords from the setup command. The server binds to 127.0.0.1. Use the password for the role you select at [Local account access](http://localhost:3000/pilot/). The admin dashboard is at [Takeover Admin](http://localhost:3000/takeoveradmin/). Sign out to switch accounts. If port 3000 is occupied, run `npm run dev -- --port 3001` and use `http://localhost:3001/takeoveradmin/`.

## Try the workflow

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

The local demo uses `setup:local`. To test learner and tutor accounts, connect a separate Supabase development project. Use test users and sample data.

1. Use a Supabase development project. In its SQL Editor, run any pending files in `supabase/migrations/` in filename order. After `202612150001_marketplace_accounts.sql`, run `202612150002_remove_adult_attestation.sql` and `202612150003_require_verified_email.sql` if they are pending. The last migration requires a confirmed email for private marketplace data and admin membership checks.
2. Open `.env.local` in the repository root with `nano .env.local` or your preferred editor. Add the four variables from `.env.example` to the file and preserve any local pilot entries. Copy the Project URL and **publishable** key from Supabase **Connect** into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` exactly as named. Generate `ACCOUNT_RECOVERY_SECRET` with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and keep it private. Set `SKILL_SWAPPER_ORIGIN` to the exact origin you open in your browser, usually `http://localhost:3000`. In Nano, press Ctrl+O, Enter, and Ctrl+X to save and exit.
3. In Supabase **Authentication → Sign In / Providers**, allow email signup, keep **Confirm email** enabled, and keep anonymous sign-ins off. In the Email provider, use a six-digit OTP and set **Email OTP expiration** to 600 seconds for the test. This expiration setting also applies to password reset links. In **URL Configuration**, set **Site URL** to your app origin and allow that origin's `/account/reset/` URL. Set both code templates and keep the reset link as shown below.
4. Start `npm run dev`. In a second terminal from the repository root, run `npm run check:auth`. It checks Supabase Auth settings, the signup form, and sign-in enforcement on `/account/` and `/takeoveradmin/` without printing credentials or sending email.
5. Choose Learner at `/sign-in/` and request a code using a Supabase project-team email. Enter the code in the same browser to finish creating the account. Save a private learning request, then sign out and use **Use an email code instead** to sign in again. Repeat with a second test email as a tutor to exercise applications. Accounts that already have a password can still sign in with it.

On `/sign-in/`, **Sign in** and **Create an account** indicate that the app has accepted the four settings. If you see **Open the local pilot**, make sure you saved all four values in the repository’s `.env.local` and restarted the dev server. Check the variable names against `.env.example` and remove any `NEXT_PUBLIC_` prefixes from the two Supabase names.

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

Supabase sends and verifies the codes. The app keeps a short-lived browser cookie with the pending email, shows the same send response for eligible and ineligible addresses, and enforces a one-minute resend delay in that browser. Supabase's own send and verification limits still apply. Check **Auth Logs** for delivery failures. The built-in sender serves project team members and allows two messages an hour across the project. For external testers, connect a transactional SMTP provider with a verified sender and check **Authentication → Rate Limits** after enabling it. See the [Supabase SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp).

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

Open the homepage and choose a lesson, or go to [Pizza fractions](http://localhost:3000/teach/pizza/). Show Pip a correction, choose the reason and check a fresh example. The hint can switch to Roman Urdu. You can practise an explanation privately during the second step. Only the selected answer is checked.

Each lesson has three final problems. Finishing a round saves a completion flag for this browser. The homepage suggests an untaught topic, and reopening a lesson from its card picks the first unfinished round. “Pass the pencil” lets you choose a round to play on the same computer or copy a link. Localhost links require a local server at the same address on the receiving device. Try “Draft a tutor question” at each step to see the different editable questions. Saving explicitly replaces any previous browser draft.

The feature uses authored problems with instant feedback. It requires no account, external APIs, database migrations or new dependencies. Run the content and progress checks with Node.js 22.13 or newer.

```bash
node --experimental-strip-types --test tests/pip.test.mjs
```
