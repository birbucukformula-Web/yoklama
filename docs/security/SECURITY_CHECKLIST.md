# Yoklama — Security & Privacy Verification Checklist

> **Document Status:** Pre-Backend Testable Security Checklist (Documentation Only)  
> **Rule:** Every unimplemented backend, infrastructure, and operational security control below **must remain unchecked (`[ ]`)** until actually implemented and verified by automated or documented manual tests in its target roadmap phase.  
> **Companion Documents:** [THREAT_MODEL.md](./THREAT_MODEL.md) · [PRIVACY_REQUIREMENTS.md](./PRIVACY_REQUIREMENTS.md) · [ROADMAP.md](../../ROADMAP.md)

---

## Phase 04 — Database Architecture

### PostgreSQL Constraints & Transaction Integrity
- [ ] Enforce primary keys, foreign keys, `NOT NULL`, and `CHECK` constraints across all tables (roles, department/unit references, non-negative coin amounts/prices, valid session status enums).
- [ ] Enforce at most one active attendance session per user via a partial unique index (`WHERE check_out_at IS NULL`).
- [ ] Enforce multi-unit deduplication semantics in schema/views so one user's same-day attendance cannot inflate department/team day totals.
- [ ] Enforce uniqueness constraints preventing duplicate inventory ownership `(user_id, item_id)` and duplicate attendance coin payouts `(session_id, transaction_type)`.
- [ ] Verify exact user GPS coordinates (latitude/longitude) have **zero** columns in the PostgreSQL schema.
- [ ] Implement server-side transactional RPCs (`SELECT ... FOR UPDATE` / serializable isolation) for coin crediting and shop purchases.

### Row Level Security (RLS) Foundations
- [ ] Enable `ROW LEVEL SECURITY` (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on **every** public-schema table with zero default-open policies.
- [ ] Revoke unnecessary `anon` and `authenticated` table privileges (`INSERT`/`UPDATE`/`DELETE` blocked on ledger, role, QR, and audit tables except through validated RPCs).
- [ ] Audit every `SECURITY DEFINER` PostgreSQL function for explicit `SET search_path = public, pg_temp` and internal caller authorization checks (`auth.uid()`).

### Secret Management & Environment Isolation (Database)
- [ ] Provision completely separate Supabase projects for development/staging and production.
- [ ] Commit `.env.example` containing placeholder variable names only; confirm `.env*` files are excluded by `.gitignore`.
- [ ] Verify `SUPABASE_SERVICE_ROLE_KEY` is never exposed with a `NEXT_PUBLIC_` prefix and never bundled into client JavaScript.

---

## Phase 05 — Authentication & Authorization

### Authentication & Session Security
- [ ] Configure Supabase Auth with strong password requirements and short-lived access tokens + refresh token rotation.
- [ ] Use `HttpOnly`, `Secure`, `SameSite=Lax` cookies via `@supabase/ssr` for session persistence.
- [ ] Verify logout revokes the server session and clears client state/cookies cleanly.
- [ ] Implement password reset securely without leaking whether an email address is registered (account enumeration prevention).
- [ ] Apply approved Captain MFA policy once decided (`PD-01`).

### Secure Account Provisioning
- [ ] Disable public self-registration in Supabase Auth (invitation-only enrollment).
- [ ] Enforce single-use, expiring invitation links per approved policy (`PD-02`) with server-side validation and audit logging.

### Server-Side Role & Organization Validation
- [ ] Derive caller identity, role (`member`, `unit_captain`, `department_captain`, `team_captain`), `department_id`, `managed_department_id`, `managed_unit_id`, and unit assignments exclusively on the server/database—never from client request bodies.
- [ ] Block direct API/PostgREST attempts by non-authorized users to modify roles, organizational assignments, or protected tables.
- [ ] Verify peer-level and lower-level captains cannot query protected captain attendance records via direct API or PostgREST calls.

### Account Deactivation & Session Revocation Testing
- [ ] Implement account deactivation flow per approved policy (`PD-07`).
- [ ] Test that deactivating an account immediately revokes active sessions/refresh tokens, blocks API/PostgREST access, removes live workshop access, and drops active Realtime subscriptions.

---

## Phase 06 — QR Attendance System

### QR Validation & Replay Protection
- [ ] Generate cryptographically unpredictable, server-signed/server-stored QR tokens with rotation support and immediate invalidation of superseded tokens.
- [ ] Validate QR tokens strictly server-side; reject expired, rotated, forged, or malformed tokens with safe error messages.
- [ ] Verify scanner safely rejects arbitrary/external URLs encoded in rogue QR codes without navigating or executing payloads.
- [ ] Enforce server-generated UTC timestamps (`now()`) for all check-in and check-out events (ignore any client-supplied timestamp).
- [ ] Verify parallel check-in/check-out requests from the same user cannot create duplicate active sessions.

### GPS Validation Limitations & Non-Persistence
- [ ] Perform optional workshop proximity checks transiently on the server only during explicit check-in/check-out actions; store zero exact GPS coordinates in the database, analytics, or logs.
- [ ] Treat GPS strictly as a soft proximity signal alongside rotating QR and session state checks; handle indoor GPS unavailability gracefully per approved fallback policy (`PD-04`).

### Camera & Geolocation Lifecycle Testing
- [ ] Verify camera permission is requested only when the user starts scanning on `/attendance/scan`.
- [ ] Test that all `MediaStreamTrack`s transition to `readyState === "ended"` immediately after scan completion, error, cancellation, route navigation, or page unload.
- [ ] Verify zero camera frames or image blobs are transmitted over the network.
- [ ] Verify geolocation uses one-shot `getCurrentPosition` only (zero `watchPosition` or background polling) and no microphone/contacts permissions are requested.

---

## Phase 07 — Live Pixel Workshop

### Realtime Subscription Authorization
- [ ] Restrict the active workshop presence endpoint and Supabase Realtime channel strictly to authenticated, active team members (verify unauthenticated and deactivated accounts are rejected).
- [ ] Verify Realtime broadcasts and presence API responses contain **only** public workshop fields (`id`, `displayName`, `avatar`, `departmentName`, neutral captain indicator)—zero unit memberships, check-in timestamps, durations, absent members, coin balances, or inventory.
- [ ] Verify multi-unit members appear exactly once in active presence queries and search results.
- [ ] Apply approved stale-session / live presence privacy safeguards (`PD-08`).

---

## Phase 08 — Avatar Customization

### Private Avatar Ownership & Validation
- [ ] Enforce RLS so users can update only their own avatar configuration (`auth.uid() = user_id`).
- [ ] Validate server-side on avatar save that every equipped item ID exists in the starter catalog or the user's owned inventory (`user_inventory`).
- [ ] Validate color/slot payloads against strict server-side schemas to prevent stored XSS or malformed configuration injection.

---

## Phase 09 — Coin Economy

### Server-Controlled Coin Transactions
- [ ] Compute attendance coin rewards exclusively server-side upon valid check-out; reject any client-supplied coin delta or balance.
- [ ] Record all coin credits and debits in an append-only ledger table with RLS blocking direct client `INSERT`/`UPDATE`/`DELETE`.
- [ ] Enforce idempotency/uniqueness so a single attendance session can never mint duplicate coin rewards even under concurrent check-out retries.
- [ ] Enforce approved daily coin caps and forgotten check-out rules (`PD-05`) server-side.

---

## Phase 10 — Shop & Inventory

### Atomic Purchase Operations & Private Inventory Ownership
- [ ] Execute item purchases inside a single atomic PostgreSQL transaction/RPC that validates item existence, server-side catalog price, non-ownership, and sufficient balance under row locking.
- [ ] Verify concurrent parallel purchase requests for the same item or near-zero balance succeed at most once and never produce negative coin balances or duplicate inventory rows.
- [ ] Enforce RLS so personal inventory and coin transaction histories are readable only by the owning user (never publicly exposed to other members or live workshop queries).

---

## Phase 11 — Captain Dashboard

### Restricted Report Access
- [ ] Enforce server-side and RLS report scoping across all 4 roles:
  - `unit_captain`: authorized unit weekly day-based view only (no monthly reports, no PDF archive, no detailed sessions).
  - `department_captain`: managed department (including unassigned department members & subordinate unit captains) weekly/monthly day-based views and department-scoped day-based PDF archive only; excluded from peer/higher captains, other departments, detailed sessions, and restricted legacy archives.
  - `team_captain`: authorized team-wide scope including detailed sessions, organization management, global QR rotation, audit logs, and restricted legacy archives.
- [ ] Verify standard reports and generated monthly PDFs exclude individual session durations, rankings, scores, and automatic disciplinary triggers.

### Tamper-Resistant Audit Logs
- [ ] Log all sensitive captain actions (manual attendance corrections with reason, QR rotations, role/department/unit changes, member invitations/deactivations, settings changes) server-side inside the same transaction as the state change.
- [ ] Protect audit logs as append-only in PostgreSQL RLS (deny `UPDATE` and `DELETE` for all application roles, including `team_captain`).
- [ ] Restrict audit log read access strictly to `team_captain`.

### Secure Storage & Signed URLs
- [ ] Store all monthly PDF reports and restricted legacy archives in private Supabase Storage buckets (zero public URLs).
- [ ] Verify Storage RLS policies and signed-URL issuing endpoints enforce role & department scope before generating short-lived signed URLs.
- [ ] Set `Cache-Control: private, no-store` on sensitive report API and PDF download responses.

---

## Phase 12 — Integration & Responsive UI

### Development & Production Environment Isolation
- [ ] Confirm `NEXT_PUBLIC_DEMO_MODE` is strictly disabled/unset in production builds and never influences backend auth or database queries.
- [ ] Audit all Next.js Server Components/Route Handlers (`cacheComponents`) to guarantee authenticated or role-scoped data is never cached across users.
- [ ] Verify error messages returned to clients are user-friendly and never expose raw SQL errors, stack traces, or internal tokens.
- [ ] Audit frontend code for zero unsafe HTML injection (`dangerouslySetInnerHTML`) and zero sensitive PII/token logging in `console.*`.

---

## Phase 13 — Testing & Security

### Direct API & RLS Authorization Tests
- [ ] Run automated direct-API and direct-PostgREST negative tests across all 4 roles (`member`, `unit_captain`, `department_captain`, `team_captain`) plus unauthenticated and deactivated callers.
- [ ] Verify every protected endpoint, RPC, Realtime channel, and Storage bucket rejects unauthorized direct requests.

### Rate Limiting
- [ ] Configure and test rate limiting (returning HTTP `429`) on login, password reset, invitation acceptance, QR check-in/out, shop purchase, and PDF generation/download endpoints.
- [ ] Enforce bounded pagination limits and query-length caps on search and reporting endpoints.

### Security Headers & HTTPS
- [ ] Configure and verify production HTTP headers: `Content-Security-Policy`, `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`), and restrictive `Permissions-Policy`.
- [ ] Verify HTTPS enforcement and secure cookie flags (`HttpOnly`, `Secure`, `SameSite`).

### Dependency Auditing & Secret Scanning
- [ ] Configure GitHub Actions CI to run `npm audit`, TypeScript checks, ESLint, and automated security tests on every pull request.
- [ ] Enable GitHub secret scanning and push protection; verify zero secrets exist in Git history or client build artifacts.
- [ ] Verify XSS, SQL injection, CSRF, QR abuse, coin tampering, and concurrent transaction race-condition test suites all pass.

---

## Phase 14 — Deployment & Pilot Release

### Production Environment & Secret Management
- [ ] Configure separate production environment variables in Vercel and Supabase with least-privilege team access and MFA on maintainer accounts.
- [ ] Verify `NEXT_PUBLIC_DEMO_MODE` is absent/false in Vercel production environment variables and confirm demo UI controls are absent on the live production URL.

### Backup & Recovery Testing
- [ ] Enable automated daily PostgreSQL backups (and Point-in-Time Recovery if available on the selected plan) plus protected archival of critical monthly reports.
- [ ] Execute and document a non-production database restore drill verifying data integrity before pilot launch.

### Privacy & KVKK Review
- [ ] Finalize and publish approved KVKK `Aydınlatma Metni`, designated data controller details, retention schedule, and international data transfer assessment (`PD-06`, `PD-09`, `PD-10`, `PD-11`).
- [ ] Confirm synthetic test data is completely purged from the production database prior to pilot onboarding.

---

## Phase 15 — Production & Maintenance

### Incident Response
- [ ] Finalize and approve the security incident response runbook (`PD-12`), including key rotation, session revocation, escalation contacts, and KVKK breach notification timelines.
- [ ] Conduct a tabletop walkthrough of credential compromise and data-leak containment procedures with maintainers.

### Final Production Security Review & Ongoing Operations
- [ ] Complete a final pre-v1.0.0 production security sign-off verifying all Phase 04–14 checklist items above are checked and evidenced.
- [ ] Establish recurring semester/quarterly reviews for captain role rosters, deactivated accounts, dependency updates, backup health, and audit log anomaly checks.
