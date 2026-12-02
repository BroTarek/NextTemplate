# Privacy and compliance (GDPR · Egypt PDPL Law 151/2020)

> Engineering guide, not legal advice. Have counsel review the policy texts and the
> data inventory before going live.

## What the app implements

| Requirement | Implementation |
|---|---|
| Consent before optional tracking, granular, withdrawable | `lib/privacy/consent.ts`, `components/privacy/ConsentManager.tsx` (banner: Accept / Reject / Customize with equal weight; dialog with per-category switches) |
| Consent actually enforced | `lib/privacy/effects.ts`: PostHog opted-out by default, recordings and Sentry Replay added only with "replays" consent, stopped immediately on withdrawal |
| Proof of consent | versioned cookie with timestamp; bump `CONSENT_VERSION` to re-ask (new purpose/processor) |
| Server knows the choice | `lib/privacy/server.ts` → `getServerConsent()` |
| Right of access / portability | `/settings/privacy` → "Download my data" → `app/api/me/export/route.ts` (streamed JSON, rate-limited, `no-store`) |
| Right to erasure | "Delete my account" → `lib/privacy/actions.ts` (re-auth with password, 30-day grace, all sessions revoked) |
| Information duties | `/privacy` (template: controller, purposes, legal bases, retention, processors, transfers, rights) |
| Accessibility statement | `/accessibility` (WCAG 2.2 AA status, known limitations, feedback contact) |
| Always reachable | `components/legal/LegalFooter.tsx` on every page (privacy, accessibility, cookie settings) |
| Data minimisation in logs | `lib/privacy/pii.ts` (pseudonymised emails, truncated IPs), logger redaction, Sentry `sendDefaultPii: false`, masked replays |
| Security of processing | see `docs/security.md` |

## Consent categories

| Category | Tools | Default | Legal basis |
|---|---|---|---|
| Strictly necessary | session, CSRF, locale, consent cookies; Turnstile on auth forms | on | necessary for the service / legitimate interest (security) |
| Error monitoring (no recordings) | Sentry errors and traces | on | legitimate interest (keeping the service working), documented in the policy |
| Analytics | PostHog events | **off** | consent |
| Session replays | Sentry Replay, PostHog recordings | **off** | consent |

## What the .NET backend must do

- `GET /me/export`: assemble all personal data about the user (profile, roles, consent history,
  audit entries about them, uploaded files list) as JSON; log the export in the audit trail.
- `DELETE /me` with password: deactivate now, revoke all sessions, purge after 30 days
  (database, search indexes, file storage, backups by rotation); keep data under legal hold
  (invoices, tax records) separately with its own retention.
- Retention jobs that actually delete data at the end of each period in the policy table.
- A record of processing activities (RoPA) and processor agreements (DPAs) for every vendor.

## Egypt PDPL notes for engineers

- Controllers and processors may need a licence or permit from the **Personal Data Protection
  Center (PDPC)**, and a data protection officer must be appointed.
- **Cross-border transfers** need adequate protection and, in many cases, Center approval: this
  affects where you host and which SaaS (Sentry, PostHog, email) you choose. EU-hosted or
  self-hosted options (PostHog EU / self-hosted, Sentry EU region) simplify this.
- Sensitive data (health, biometrics, children's data, financial data…) has stricter rules:
  avoid collecting it in this app unless required.
- Breach notification deadlines are short: have an incident runbook before launch.
- The law's executive regulations are evolving: check the current version with counsel.
