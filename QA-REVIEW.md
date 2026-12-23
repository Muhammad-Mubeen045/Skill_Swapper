# Pre-launch quality review — 23 December 2026

## Verified in the isolated development environment

- 29 automated tests: account configuration, email-code parsing, learning activities, role checks, moderation, review privacy, rate limits, question feeds and input validation.
- TypeScript and production compilation passed.
- 59 local HTTP checks: navigation routes, all ten lessons, all learning-lab sections, community discussion and search, missing routes, protected routes, all three synthetic role sign-ins, incorrect password, cross-origin POST rejection, sign-out and session revocation. Responses were checked for private caching, CSP frame protection and content-type protection.
- `npm audit --omit=dev` returned no known vulnerabilities at the time of the check. This does not prove the application is vulnerability-free.

## User experience and security changes

- Marketplace-first home page, clearer study and tutoring navigation, explicit account entry point and more professional account and workspace copy. Retain the guided exercises and applied project as optional learning activities.
- Form submission feedback and pending-state duplicate-click protection on email, account and verification forms. Failed password sign-in stays in password mode.
- Missing profile recovery uses existing verified-user onboarding RPC. Removed redundant learner navigation and clarified private requests are not purchases or confirmed bookings.
- Incomplete account configuration no longer silently falls back to test accounts; production cannot use the local demo. Question URLs that do not exist return 404 rather than streamed 200 responses.

## Before production release (not verified here)

- Configure a staging Supabase project and apply all pending migrations, including the onboarding RPC. Run `npm run check:auth` and `npm run check:questions`. Test receiving, resending and expiring OTPs, valid and invalid password login, recovery, tutor onboarding, cross-account access, admin MFA and actual database RLS on the deployed instance.
- Check the exact deployed HTTPS domain, DNS, certificate, redirect allowlist, cookie behavior, reverse-proxy settings, and production persistence. No live domain or Supabase credentials were available during this review.
- Run browser-based desktop and mobile interaction/overflow checks. The local Chromium executable was unavailable in the test environment; source layout changes and HTTP coverage are not a visual QA pass.
- Complete approved provider integration, booking, safeguarding for minors, support and incident response before accepting real customers or real payments. Existing local payment simulations are not live checkout.

## Reproduce locally

Use a fresh checkout and do not run another server on port 3000. `npm ci`, `npm test`, `npm run typecheck`, `npm run build`, `npm run check:local`. The final command starts and stops the demo on loopback and uses synthetic test accounts, not Supabase. It is intended for an isolated development copy.
