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
