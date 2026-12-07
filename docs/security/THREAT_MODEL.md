# Yoklama — Security & Privacy Threat Model

> **Document Status:** Pre-Backend Security Baseline (Documentation Only)  
> **Applies To:** Yoklama Web Application (`Next.js` App Router + planned `Supabase` / `PostgreSQL` + `Vercel`)  
> **Scope Note:** As of Phase 03 / Demo 03, Yoklama runs as an in-memory frontend prototype. Existing client-side guards (`CaptainDemoGuard`, `access-scope.ts`, `IS_DEMO_MODE`) are demonstration controls only and **do not constitute real backend security**. All backend controls described below are target architectural mitigations mapped to Phases 04–15 of [ROADMAP.md](../../ROADMAP.md).

---

## 1. System Overview & Assets

Yoklama is an invitation-only workshop attendance and virtual team space application for ~100 team members organized into a four-tier hierarchy:

- **Organizational Hierarchy:** `Team → Departments → Units → Members` (supporting multi-unit memberships and department members without unit assignment).
- **Roles:** `member`, `unit_captain`, `department_captain`, `team_captain`.
- **Reporting Model:** Standard captain reports are strictly **day-based** (`Europe/Istanbul` calendar days), alphabetically ordered, and non-evaluative. Raw check-in/check-out timestamps and durations are restricted internally for attendance verification, correction, and coin calculations.

### Critical Assets

| Asset ID | Asset | Sensitivity | Notes |
| --- | --- | --- | --- |
| A1 | User accounts, credentials & auth sessions | High | Invitation-only accounts; captain roles carry elevated visibility/actions. |
| A2 | Personal identity & organization profile | Medium | Name, email, role, department, and unit assignments. |
| A3 | Detailed attendance sessions (timestamps, durations, corrections) | High | Restricted; must not leak to unauthorized peers, lower captains, or public views. |
| A4 | Day-based weekly/monthly reports & archived PDFs | High | Scoped strictly by unit, department, or team authorization; legacy archives restricted. |
| A5 | Live workshop presence state | Medium–High | Reveals physical presence in real time; must be restricted to authorized active team members. |
| A6 | Workshop QR tokens & rotation state | High | Controls check-in/check-out validity; rotated periodically. |
| A7 | Coin balances, ledger transactions, inventory & avatar ownership | Medium | Server-authoritative cosmetic economy; equal starting conditions, no transfer/gambling. |
| A8 | Audit logs | High | Accountability record for captain interventions, QR rotation, and role changes. |
| A9 | Client camera & transient location data | High | Transient hardware/sensor input; must never be persisted or exfiltrated. |
| A10 | Secrets, service-role keys, CI/CD & hosting infrastructure | Critical | Full database/deployment compromise if leaked. |

---

## 2. Trust Boundaries & Threat Actors

### Trust Boundaries
1. **Untrusted Browser Client ↔ Next.js Server / Route Handlers / Server Actions:** All client state, form inputs, headers, cookies, GPS coordinates, and decoded QR payloads are untrusted.
2. **Application Server / Client ↔ Supabase (Auth, PostgREST, Realtime, Private Storage):** Every database query, storage download, and Realtime channel must be enforced by PostgreSQL Row Level Security (RLS) and server-side checks.
3. **Physical Workshop Space ↔ User Mobile Devices:** Printed/displayed workshop QR codes can be photographed, shared remotely, or tampered with physically.
4. **Development / Demo Builds ↔ Production Hosting:** Synthetic data and demo controls (`NEXT_PUBLIC_DEMO_MODE`) must never cross into production.

### Threat Actors
- **Unauthenticated external attacker:** Probes public endpoints, steals sessions, exploits XSS/CSRF/supply-chain flaws, or attempts credential stuffing.
- **Curious or opportunistic team member:** Attempts remote check-in via shared QR or GPS spoofing, tampers with coin/shop requests, or queries other members' attendance.
- **Over-reaching or compromised captain:** Attempts to read peer/higher captain attendance, out-of-scope departments/units, restricted legacy archives, or tamper with records/audit logs.
- **Malicious insider / compromised maintainer:** Abuses elevated Supabase, GitHub, or Vercel access, or leaks personal data.

---

## 3. Threat Catalog

### TM-01 — Account Takeover
- **Affected Assets:** A1, A2, A3, A4, A7, A8.
- **Potential Impact:** Attacker impersonates a member or captain, accesses personal or scoped team attendance data, manipulates workshop check-ins, or abuses captain tools.
- **Proposed Mitigations:**
  - Use Supabase Auth with strong password policy and breached-password protection if available.
  - Enforce rate limiting and lockout/backoff on login and password-reset endpoints.
  - Use short-lived access tokens with HttpOnly/Secure/SameSite session cookies and refresh token rotation.
  - Propose MFA for captain roles (pending team approval; see [PRIVACY_REQUIREMENTS.md](./PRIVACY_REQUIREMENTS.md)).
  - Invalidate active sessions upon password change or account deactivation.
- **Residual Risks:** Phishing or password reuse on unmanaged personal devices remains possible without mandatory phishing-resistant MFA.
- **Verification Criteria:** Automated auth tests verify login throttling, session invalidation after password reset/logout, and rejection of revoked tokens.
- **Responsible Roadmap Phase:** Phase 05, Phase 13.

### TM-02 — Unauthorized API Access
- **Affected Assets:** A2, A3, A4, A5, A6, A7, A8.
- **Potential Impact:** Unauthenticated or unauthorized callers read or mutate attendance records, member rosters, QR tokens, coin ledgers, or PDF archives by bypassing the UI and calling Next.js APIs or Supabase PostgREST directly.
- **Proposed Mitigations:**
  - Deny all anonymous access to private tables via PostgreSQL RLS (`ENABLE ROW LEVEL SECURITY` + explicit policies; zero default-open grants).
  - Validate authenticated sessions on every Server Action, Route Handler, and database RPC.
  - Never rely on client-side guards (`CaptainDemoGuard`, hidden navigation links) for enforcement.
- **Residual Risks:** Misconfigured table grants or overly broad `SECURITY DEFINER` PostgreSQL functions can bypass RLS if not reviewed.
- **Verification Criteria:** Direct API/PostgREST integration tests using unauthenticated and lower-privileged JWTs return `401`/`403` or empty authorized sets for every protected resource.
- **Responsible Roadmap Phase:** Phase 04, Phase 05, Phase 13.

### TM-03 — Privilege Escalation
- **Affected Assets:** A1, A3, A4, A6, A8.
- **Potential Impact:** A `member` elevates to a captain role, or a `unit_captain`/`department_captain` accesses `team_captain` capabilities (detailed sessions, global QR rotation, audit logs, organization management, restricted legacy archives).
- **Proposed Mitigations:**
  - Store canonical role, `department_id`, `managed_department_id`, `managed_unit_id`, and unit memberships exclusively in server-controlled PostgreSQL tables; never trust role claims supplied by the client.
  - Restrict role/organization mutations strictly to authorized `team_captain` RPCs with audit logging and prevent self-elevation.
  - Enforce role hierarchy and scope boundaries inside PostgreSQL RLS policies and server-side API handlers.
- **Residual Risks:** Stale JWT custom claims if role changes are cached in JWTs rather than evaluated against authoritative database state or forced revalidation.
- **Verification Criteria:** Negative authorization tests attempt role mutation and cross-role endpoint calls for all 4 roles (`member`, `unit_captain`, `department_captain`, `team_captain`) and verify strict denial.
- **Responsible Roadmap Phase:** Phase 04, Phase 05, Phase 11, Phase 13.

### TM-04 — Captain Authority Abuse
- **Affected Assets:** A3, A4, A6, A8.
- **Potential Impact:** A legitimate captain accesses out-of-scope members, inspects peer/higher captain attendance, alters attendance records without accountability, or uses attendance counts punitively.
- **Proposed Mitigations:**
  - Enforce strict organizational scoping (`unit_captain` → assigned unit weekly window only; `department_captain` → assigned department including unassigned department members & subordinate unit captains, excluding peer/higher captains; `team_captain` → authorized team scope).
  - Keep standard captain reports strictly day-based without durations, rankings, or automated disciplinary flags.
  - Record every manual attendance correction, QR rotation, and membership/role change in append-only tamper-resistant audit logs (`actor_id`, timestamp, reason, before/after state).
  - Establish governance and appeal workflows for manual corrections (pending team approval).
- **Residual Risks:** A `team_captain` with legitimate team-wide authority could still view authorized records inappropriately; organizational governance and audit log review are required.
- **Verification Criteria:** Cross-scope RLS tests confirm peer/higher captain records and other departments/units are unreachable; manual correction tests verify mandatory reason + immutable audit log creation.
- **Responsible Roadmap Phase:** Phase 04, Phase 06, Phase 11, Phase 13.

### TM-05 — Cross-Account Data Leakage
- **Affected Assets:** A2, A3, A4, A5, A7.
- **Potential Impact:** One user observes another user's private attendance timestamps, coin balance, purchase history, inventory, notifications, or scoped reports due to shared caches, missing `user_id` filters, or Next.js cache misconfiguration.
- **Proposed Mitigations:**
  - Enforce per-user ownership in RLS (`auth.uid() = user_id`) for private tables (notifications, coin transactions, inventory, personal attendance details).
  - Ensure authenticated Next.js Server Components/Route Handlers with `cacheComponents` never cache user-specific responses across requests (`cookies()`/`headers()` dynamic boundaries, no shared global mutable state on the server).
  - Clear client state on logout and account switches.
- **Residual Risks:** Improper use of Next.js caching directives (`"use cache"`) around authenticated queries could serve cross-user data if code review misses it.
- **Verification Criteria:** Multi-account integration tests (2+ concurrent authenticated users) verify strict isolation of personal attendance, coins, inventory, notifications, and scoped reports with zero cache bleed.
- **Responsible Roadmap Phase:** Phase 04, Phase 05, Phase 12, Phase 13.

### TM-06 — Personal Data Breaches
- **Affected Assets:** A2, A3, A4, A8.
- **Potential Impact:** Bulk exposure of team members' personal details and attendance patterns, creating physical-routine privacy risks and KVKK compliance violations.
- **Proposed Mitigations:**
  - Practice strict data minimization (collect only name, email, organizational role/department/units, and required attendance data; never persist exact GPS coordinates or camera frames).
  - Encrypt data in transit (TLS/HTTPS) and at rest (managed Supabase/PostgreSQL storage encryption).
  - Keep private storage buckets non-public and restrict bulk export/download endpoints to authorized captains only.
  - Never place real personal data in Git repositories, issue trackers, logs, or AI tooling.
- **Residual Risks:** Compromise of Supabase administrative credentials or an authorized captain exporting a PDF/CSV and sharing it externally cannot be prevented purely by technical controls.
- **Verification Criteria:** Schema review confirms minimal PII columns and zero GPS coordinate storage; bucket audit confirms zero public read access; log audit confirms no PII/coordinate leakage.
- **Responsible Roadmap Phase:** Phase 04, Phase 11, Phase 13, Phase 14.

### TM-07 — Live Workshop Presence Monitoring and Physical Privacy Risks
- **Affected Assets:** A5, A2.
- **Potential Impact:** Unauthorized outsiders—or overly detailed UI fields—track when specific individuals physically arrive at or leave the workshop, enabling stalking, social surveillance, or peer pressure.
- **Proposed Mitigations:**
  - Restrict live workshop presence API and Supabase Realtime channels strictly to authenticated, active team members.
  - Expose only minimal public workshop fields: display name, avatar configuration, canonical department name, and neutral captain indicator. Never expose unit memberships, check-in timestamps, elapsed durations, attendance history, coins, or inventory in the live workshop view or Realtime payloads.
  - Evaluate additional live presence privacy safeguards (e.g., auto-checkout timeout or visibility options) as a pending team decision.
- **Residual Risks:** Authenticated active team members can still observe who is currently checked into the workshop in real time (inherent to the core live workshop feature).
- **Verification Criteria:** Realtime payload inspection and API tests verify unauthenticated/deactivated users cannot subscribe and payloads contain zero prohibited fields.
- **Responsible Roadmap Phase:** Phase 07, Phase 13.

### TM-08 — QR Sharing, Replay and Malicious QR Replacement
- **Affected Assets:** A6, A3, A7.
- **Potential Impact:** Members photograph and share the workshop QR remotely to fake attendance; attackers replay expired QR payloads; or someone tapes a malicious/phishing QR code over the physical workshop poster.
- **Proposed Mitigations:**
  - Use signed, opaque, server-validated QR tokens (no trust in raw client timestamps or static URLs) with periodic rotation (weekly or configurable) and immediate invalidation on rotation.
  - Validate QR token format strictly inside the scanner before any processing; never auto-navigate or open external URLs decoded from scanned QR codes.
  - Combine QR validation with server-side session state checks (single active session per user, check-in/check-out state machine) and optional workshop geofence verification.
  - Finalize QR fraud prevention policy (rotation cadence, physical placement, signage) with the team.
- **Residual Risks:** A member physically present can still photograph an active QR and send it to a remote peer within the same rotation window unless secondary physical verification is enforced.
- **Verification Criteria:** Replay tests reject rotated/expired/malformed/external-URL QR payloads; scanner tests confirm arbitrary URLs are rejected safely without navigation.
- **Responsible Roadmap Phase:** Phase 06, Phase 13, Phase 14.

### TM-09 — GPS Spoofing
- **Affected Assets:** A3, A6, A9.
- **Potential Impact:** Tech-savvy users spoof browser/device geolocation (`Chrome DevTools` overrides, Android mock-location apps) to pass proximity checks from outside the workshop.
- **Proposed Mitigations:**
  - Treat browser geolocation strictly as a **soft deterrent signal**, never as a cryptographic proof of physical presence.
  - Perform geofence distance evaluation transiently on the server (using workshop coordinates + configurable radius) and store only a coarse boolean/verification outcome—never persist exact user GPS coordinates.
  - Layer defenses: rotating workshop QR codes, single-session state validation, server-side timestamps, and captain review of anomalies.
  - Define an accessible fallback procedure when legitimate devices lack GPS signal indoors (pending team approval).
- **Residual Risks:** Determined users with mock-location tools can still spoof coordinates if they also obtain the current QR token.
- **Verification Criteria:** Tests verify out-of-range coordinates are handled per policy, spoofed/missing GPS errors fail gracefully without crashing, and zero latitude/longitude values are stored in DB or logs.
- **Responsible Roadmap Phase:** Phase 06, Phase 13.

### TM-10 — Camera and Geolocation Permission Misuse
- **Affected Assets:** A9.
- **Potential Impact:** Camera stays active after leaving the scanner, frames are unintentionally transmitted, geolocation runs continuously in the background, or unnecessary device permissions (microphone, contacts) are requested—eroding user trust.
- **Proposed Mitigations:**
  - Request camera permission solely when the user explicitly initiates QR scanning on `/attendance/scan`; immediately stop all `MediaStreamTrack`s on scan completion, cancellation, error, route unmount, or tab visibility loss.
  - Perform QR decoding strictly in-browser; never upload, persist, or log camera frames.
  - Request one-shot geolocation (`getCurrentPosition`, never `watchPosition`) only during active attendance submission; never track location in the background.
  - Enforce a restrictive `Permissions-Policy` header disabling unused sensors (microphone, USB, payment, etc.).
- **Residual Risks:** Browser or OS bugs may briefly retain camera indicators until garbage collection if a tab crashes abnormally.
- **Verification Criteria:** Browser lifecycle tests verify `MediaStreamTrack.readyState === "ended"` after scan/navigation, zero network requests carrying image frames, zero `watchPosition` calls, and valid `Permissions-Policy` headers.
- **Responsible Roadmap Phase:** Phase 06, Phase 12, Phase 13.

### TM-11 — Attendance Manipulation
- **Affected Assets:** A3, A4, A7.
- **Potential Impact:** Users forge check-in/check-out timestamps, create overlapping active sessions, exploit multi-unit memberships to double-count days, or leave sessions open indefinitely to inflate attendance or coins.
- **Proposed Mitigations:**
  - Generate all check-in/check-out timestamps exclusively on the database/application server (`now()` in UTC, converted to `Europe/Istanbul` for calendar-day grouping).
  - Enforce at most one active attendance session per user at the PostgreSQL level via a partial unique index (`WHERE check_out_at IS NULL`).
  - Deduplicate attendance days strictly by `(user_id, reporting_date)` regardless of unit count.
  - Implement server-side forgotten check-out rules (`needs_review` / cap / auto-close policy pending team decision) so forgotten check-outs cannot mint unbounded coins or distort days.
- **Residual Risks:** Coordinated buddy-punching (handing one's unlocked phone to a peer in the workshop) cannot be eliminated purely in software.
- **Verification Criteria:** Concurrency and API tests confirm forged client timestamps are ignored, parallel check-in requests create at most one active session, and multi-unit members receive exactly 1 attendance day per calendar day.
- **Responsible Roadmap Phase:** Phase 04, Phase 06, Phase 09, Phase 13.

### TM-12 — Incorrect Attendance Records Affecting Team Membership
- **Affected Assets:** A3, A4, A8.
- **Potential Impact:** Scanner failure, weak indoor GPS/Wi-Fi, forgotten check-out, or captain error causes inaccurate attendance records that unfairly impact a volunteer member's standing or team participation.
- **Proposed Mitigations:**
  - Enforce the non-evaluative reporting principle: standard reports show neutral attendance-day summaries with no red absence flags, scores, rankings, or automatic disciplinary triggers.
  - Flag incomplete/unresolved sessions neutrally (`needs_review`) rather than silently dropping or penalizing them.
  - Provide audited manual attendance correction capability for authorized captains and establish a documented correction/appeal procedure and device-failure fallback (pending team approval).
  - Keep minimum attendance day duration configurable and clearly labeled until finalized by the team.
- **Residual Risks:** Human judgment errors during manual review remain possible without clear team governance guidelines.
- **Verification Criteria:** UI/PDF review confirms non-evaluative disclaimers and absence of disciplinary automation; correction tests confirm original and corrected values are preserved in audit logs.
- **Responsible Roadmap Phase:** Phase 06, Phase 11, Phase 14.

### TM-13 — Coin and Inventory Manipulation
- **Affected Assets:** A7.
- **Potential Impact:** Attackers forge client requests to credit arbitrary coins, buy items with negative/modified prices, equip unowned cosmetics, or bypass balance validation.
- **Proposed Mitigations:**
  - Maintain coin balances and cosmetic ownership exclusively server-side; prohibit direct client writes to `coin_transactions`, `coin_balances`, `user_inventory`, or `shop_items` prices via RLS.
  - Calculate attendance coin rewards exclusively server-side on valid check-out using an append-only coin ledger and enforce `CHECK (amount >= 0)` / non-negative balance constraints in PostgreSQL.
  - Validate item ownership server-side before saving equipped avatar configurations.
  - Consider daily coin earning caps (pending team approval).
- **Residual Risks:** Logic bugs in server-side reward formulas could miscalculate coins until caught by unit/integration tests.
- **Verification Criteria:** Direct API tamper tests (negative price, client-supplied coin amount, equipping unowned item ID) are rejected with `400`/`403` and leave balances/ownership unchanged.
- **Responsible Roadmap Phase:** Phase 04, Phase 08, Phase 09, Phase 10, Phase 13.

### TM-14 — Duplicate Transactions
- **Affected Assets:** A7, A3.
- **Potential Impact:** Double-clicks, network retries, or parallel HTTP requests cause double check-in, double coin payout for one session, double purchase deduction, or duplicate inventory rows.
- **Proposed Mitigations:**
  - Execute purchases and coin awards inside serializable or row-locked (`SELECT ... FOR UPDATE`) PostgreSQL transactions/RPCs.
  - Enforce database uniqueness constraints: `(user_id, item_id)` on inventory, unique `(source_session_id, reason)` on attendance coin ledger entries, and idempotency keys on mutating endpoints.
- **Residual Risks:** Client UI retries may still display transient error states if network drops after server commit; clear idempotent responses mitigate user confusion.
- **Verification Criteria:** Automated concurrency tests firing 5–10 parallel purchase or check-out requests confirm exactly 1 deduction/reward, zero negative balances, and zero duplicate rows.
- **Responsible Roadmap Phase:** Phase 04, Phase 09, Phase 10, Phase 13.

### TM-15 — PDF Report Leakage
- **Affected Assets:** A4, A3, A2.
- **Potential Impact:** Unauthorized users access monthly attendance PDFs via guessable public storage URLs, cached browser links, or mis-scoped archive queries, exposing other departments' or legacy duration-based records.
- **Proposed Mitigations:**
  - Store generated PDFs exclusively in private Supabase Storage buckets with RLS policies matching the organizational scope (`team_captain` / `department_captain` only; never `unit_captain` or `member`; legacy duration-based archives restricted to `team_captain`).
  - Issue short-lived signed URLs (e.g., 60–300 seconds) only after server-side scope verification, and set `Cache-Control: private, no-store` on sensitive report responses.
  - Generate PDFs server-side (or strictly from server-scoped datasets) so unauthorized rows are never embedded into the binary PDF payload.
- **Residual Risks:** An authorized captain who downloads a PDF can redistribute the local file outside Yoklama.
- **Verification Criteria:** Storage tests verify direct/unauthenticated URL access fails (`403`/`404`), signed URLs expire, and `unit_captain`/`department_captain` cannot request out-of-scope or legacy PDFs.
- **Responsible Roadmap Phase:** Phase 04, Phase 11, Phase 13.

### TM-16 — XSS, CSRF and Injection Risks
- **Affected Assets:** A1, A2, A3, A7, A8.
- **Potential Impact:** Malicious scripts execute in a victim's browser (stealing sessions or performing unauthorized actions), forged cross-site requests trigger state changes, or SQL injection compromises the entire database.
- **Proposed Mitigations:**
  - Use parameterized PostgreSQL queries / Supabase query builder / typed RPCs exclusively—zero string-concatenated SQL.
  - Validate and sanitize all user inputs with strict schemas (e.g., `zod`) on the server; avoid `dangerouslySetInnerHTML` and untrusted URL rendering.
  - Configure strong HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options` / `frame-ancestors 'none'`).
  - Rely on `SameSite=Lax`/`Strict` cookies, Next.js Origin verification for Server Actions, and explicit CSRF protection for cookie-authenticated API routes.
- **Residual Risks:** Third-party browser extensions or overly permissive CSP directives (if required by tooling) can weaken client-side defenses.
- **Verification Criteria:** Security header scan, static lint/code audit (`dangerouslySetInnerHTML`, raw SQL), and automated XSS/SQLi/CSRF test payloads pass without execution or unauthorized state mutation.
- **Responsible Roadmap Phase:** Phase 05, Phase 12, Phase 13.

### TM-17 — Session and Token Theft
- **Affected Assets:** A1, A3, A4, A7, A8.
- **Potential Impact:** Stolen session cookies or JWTs grant full account access until expiry, especially dangerous on shared workshop computers or compromised networks.
- **Proposed Mitigations:**
  - Serve all traffic strictly over HTTPS with HSTS enabled in production.
  - Store auth session tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies via `@supabase/ssr` rather than `localStorage` where possible.
  - Use short access-token TTLs with refresh token rotation and reuse detection.
  - Provide explicit logout that revokes the session server-side and clears client cookies.
- **Residual Risks:** Local malware or an unlocked unattended device allows session use until timeout or manual revocation.
- **Verification Criteria:** Cookie inspection verifies `HttpOnly`, `Secure`, and `SameSite` flags; revoked refresh tokens fail immediately on replay.
- **Responsible Roadmap Phase:** Phase 05, Phase 13, Phase 14.

### TM-18 — Dependency and Supply-Chain Vulnerabilities
- **Affected Assets:** A1, A10, entire application.
- **Potential Impact:** Compromised or vulnerable npm packages (`next`, `pdf-lib`, QR scanner libraries, UI packages) introduce remote code execution, credential theft, or client-side skimming.
- **Proposed Mitigations:**
  - Commit `package-lock.json` and install dependencies deterministically (`npm ci`) in CI/CD.
  - Keep dependency footprint minimal (do not install unapproved packages) and review new packages before adoption.
  - Run automated vulnerability audits (`npm audit` / Dependabot / GitHub Actions CI) on PRs and scheduled intervals; patch high/critical CVEs promptly.
- **Residual Risks:** Zero-day vulnerabilities or newly compromised transitive packages may exist briefly between publication and advisory detection.
- **Verification Criteria:** CI pipeline executes `npm audit` and lockfile integrity checks; zero unresolved critical/high vulnerabilities prior to release.
- **Responsible Roadmap Phase:** Phase 13, Phase 14, Phase 15.

### TM-19 — Secret Exposure
- **Affected Assets:** A10, A1, A3, A4, A8.
- **Potential Impact:** Leaked `SUPABASE_SERVICE_ROLE_KEY`, database connection strings, or signing secrets allow complete bypass of RLS and full database compromise.
- **Proposed Mitigations:**
  - Never prefix server secrets with `NEXT_PUBLIC_`; restrict `service_role` usage strictly to isolated server-only modules (`import "server-only"`) and avoid using `service_role` when user-scoped RLS suffices.
  - Exclude `.env*` files via `.gitignore`; commit only a sanitized `.env.example` with placeholder values.
  - Store production/preview secrets solely in Vercel/Supabase environment managers; enable GitHub secret scanning and push protection.
  - Rotate any potentially exposed secret immediately.
- **Residual Risks:** Accidental logging of environment variables or pasting `.env` contents into chat/AI tools by a developer.
- **Verification Criteria:** Secret scan across repository history and compiled `.next` client bundles confirms zero server secrets in Git or client JavaScript.
- **Responsible Roadmap Phase:** Phase 04, Phase 13, Phase 14.

### TM-20 — Demo Mode Exposure in Production
- **Affected Assets:** A1, A3, A5, A6, A7.
- **Potential Impact:** If `NEXT_PUBLIC_DEMO_MODE="true"` is accidentally enabled in production, users could see synthetic demo accounts, synthetic check-in/out simulation buttons, crowd preview controls, or misleading mock notifications.
- **Proposed Mitigations:**
  - Gate all demo UI controls strictly behind centralized `IS_DEMO_MODE` (`src/config/demo-mode.ts`), which is `false` in production unless explicitly opted in.
  - Remove or hard-disable demo shortcuts once real Supabase Auth (Phase 05) is deployed to production, and add a CI/deployment assertion verifying `NEXT_PUBLIC_DEMO_MODE` is unset/false in production environments.
  - Never permit demo flags to alter backend authentication, RLS, or database writes.
- **Residual Risks:** Human misconfiguration in a preview deployment could still expose demo controls if staging/preview env vars are copied to production carelessly.
- **Verification Criteria:** Normal production build test verifies absence of `DemoAccountSelector`, `Demo QR Taraması Yap`, `Kalabalık Önizleme`, demo status preview toolbars, and synthetic demo notifications.
- **Responsible Roadmap Phase:** Phase 03 (verified for frontend), Phase 12, Phase 13, Phase 14.

### TM-21 — Denial of Service and Rate Limiting
- **Affected Assets:** A1, A3, A4, A5, A6, availability.
- **Potential Impact:** Brute-force login attempts, rapid QR validation spam, repeated PDF generation requests, or Realtime connection flooding degrade service availability or inflate hosting/Supabase costs.
- **Proposed Mitigations:**
  - Enforce rate limits on auth endpoints, QR check-in/out APIs, shop purchase APIs, and PDF report generation/download endpoints (per-IP and per-user).
  - Cap pagination page sizes, search query lengths, and Realtime channel subscriptions.
  - Set billing alerts and usage quotas on Supabase and Vercel.
- **Residual Risks:** Distributed volumetric DDoS attacks exceed application-layer rate limits and rely on edge/CDN mitigation (Vercel/Cloudflare).
- **Verification Criteria:** Automated burst tests confirm HTTP `429 Too Many Requests` responses on auth, QR, and report endpoints without server crashes.
- **Responsible Roadmap Phase:** Phase 13, Phase 14, Phase 15.

### TM-22 — Data Loss and Backup Recovery
- **Affected Assets:** A2, A3, A4, A7, A8.
- **Potential Impact:** Accidental `DROP`/`DELETE`, faulty SQL migration, or infrastructure outage destroys attendance history, coin ledgers, or archived reports.
- **Proposed Mitigations:**
  - Manage all schema changes via version-controlled SQL migrations tested in a staging/development Supabase project before production.
  - Enable automated daily database backups (and Point-in-Time Recovery if tier permits) and archive critical monthly PDFs safely.
  - Require explicit confirmation and review before destructive SQL operations or production migrations; periodically test restore procedures into a non-production environment.
- **Residual Risks:** Free/low-tier database plans may have limited backup retention windows (RPO up to 24 hours).
- **Verification Criteria:** Documented backup schedule exists and at least one dry-run database restore test succeeds in staging before full rollout.
- **Responsible Roadmap Phase:** Phase 04, Phase 14, Phase 15.

### TM-23 — Insider Threats
- **Affected Assets:** A2, A3, A4, A6, A8, A10.
- **Potential Impact:** A disgruntled team member, former captain, or departing student retains access after leaving the team, leaks attendance records, or tampers with QR/member settings.
- **Proposed Mitigations:**
  - Apply least-privilege role assignment and immediately deactivate departed members/captains with session revocation (formal offboarding procedure pending approval).
  - Protect audit logs as append-only (no `UPDATE`/`DELETE` policies for application roles) so tampering leaves a trace.
  - Enforce organizational peer/higher captain privacy boundaries in PostgreSQL RLS.
- **Residual Risks:** Authorized active members/captains can still copy data visible within their legitimate scope during active tenure.
- **Verification Criteria:** Account deactivation test confirms revoked user loses API, Realtime, and PDF access immediately; audit log RLS test confirms even `team_captain` cannot delete/alter audit rows.
- **Responsible Roadmap Phase:** Phase 05, Phase 11, Phase 13, Phase 15.

### TM-24 — Developer and Administrator Account Compromise
- **Affected Assets:** A10, entire repository, database, and production deployment.
- **Potential Impact:** Compromised GitHub, Supabase, or Vercel maintainer account allows malicious code injection, silent RLS weakening, secret exfiltration, or mass data theft.
- **Proposed Mitigations:**
  - Require MFA on all GitHub, Supabase, and Vercel administrator/maintainer accounts.
  - Enforce branch protection on `main` and `develop` with required pull request reviews and CI checks before merge.
  - Minimize the number of production Supabase/Vercel admins and review access lists each semester/season.
  - Separate development, staging, and production Supabase projects completely so developer credentials cannot touch production data.
- **Residual Risks:** Compromised developer workstation with active SSH/browser sessions can still submit malicious PRs if code review is lax.
- **Verification Criteria:** Repository and hosting audit confirms MFA enabled for maintainers, branch protection active, separate dev/prod projects, and least-privilege team access.
- **Responsible Roadmap Phase:** Phase 00, Phase 13, Phase 14, Phase 15.

---

## 4. Document Maintenance

This threat model must be reviewed and updated:
1. Prior to implementing Phase 04 (Database Architecture) and Phase 05 (Authentication & Authorization).
2. Whenever organizational roles, QR/location verification rules, coin rules, or third-party infrastructure providers change.
3. During Phase 13 (Testing & Security) and Phase 15 (Production Readiness Review).
