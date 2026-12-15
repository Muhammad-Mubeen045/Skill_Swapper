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

The local demo uses `setup:local`. To test real adult learner and tutor accounts, connect a separate Supabase development project. Use test users and sample data.

1. Create a Free Supabase project. In its SQL Editor, run the migration in `supabase/migrations/202612150001_marketplace_accounts.sql` once. Use a fresh development project so the identity and onboarding rules start from a known state.
2. Open `.env.local` in the repository root with `nano .env.local` or your preferred editor. Add the four variables from `.env.example` to the file and preserve any local pilot entries. Copy the Project URL and **publishable** key from Supabase **Connect** into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` exactly as named. Generate `ACCOUNT_RECOVERY_SECRET` with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and keep it private. Set `SKILL_SWAPPER_ORIGIN` to the exact origin you open in your browser, usually `http://localhost:3000`. In Nano, press Ctrl+O, Enter, and Ctrl+X to save and exit.
3. In Supabase Auth, keep **Confirm email** enabled and set Site URL to your exact app origin. Add that origin's `/account/reset/` URL to Redirect URLs. In the email templates update the confirmation and reset links as shown below. To send to external testers, configure a custom SMTP sender first. The default hosted email service only sends to project team addresses.
4. Restart with `npm run dev`. Create and verify a learner account at `/sign-in/`, then sign in as that account. Repeat with a second test email as a tutor to exercise applications. Save a request with the learner account and confirm that it stays private to that account.

On `/sign-in/`, **Sign in** and **Create an account** indicate that the app has accepted the four settings. If you see **Open the local pilot**, make sure you saved all four values in the repository’s `.env.local` and restarted the dev server. Check the variable names against `.env.example` and remove any `NEXT_PUBLIC_` prefixes from the two Supabase names.

**Confirm signup link**

```html
<a href="{{ .SiteURL }}/account/confirm/?type=email&amp;token_hash={{ .TokenHash }}">Confirm email</a>
```

**Reset password link**

```html
<a href="{{ .SiteURL }}/account/confirm/?type=recovery&amp;token_hash={{ .TokenHash }}">Reset password</a>
```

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
- **Keep the first real pilot for invited adults.** Configure access limits at the staging host. Add verified guardian permissions, reporting escalation, and child privacy handling before accepting minors. Set up support ownership and test backups and recovery before accepting real learner data.
- **Enable paid checkout after merchant approval.** Pilot lessons can be free. For paid sessions, pick a provider after confirming marketplace collection and tutor settlement, then test verified payments, duplicates, refunds, and disputes in its sandbox. A prepaid wallet is a separate phase.

Local build command: `npm run build`. The existing hosted mock preview does not validate these server-backed account flows.
