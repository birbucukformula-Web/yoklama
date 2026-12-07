# Yoklama — Privacy Requirements

> **Document Status:** Pre-Backend Privacy Baseline (Documentation Only)  
> **Scope Note:** This document strictly separates **Established Project Principles** (already approved for Yoklama) from **Proposed Requirements & Pending Decisions** (requiring explicit user/team review and approval before implementation). No undecided policy in Section 2 may be treated as approved or implemented.

---

## 1. Established Project Privacy Principles (Approved)

These principles govern both the current frontend prototype and all upcoming backend phases (Phases 04–15).

### 1.1 Data Minimization
- **PR-01 — Collect Only Necessary Personal Information:** Collect and store only the minimum personal data strictly required to operate workshop attendance, team organization, and cosmetic avatars (e.g., full name / display name, team email address, organizational role, department, unit assignments, attendance records, and cosmetic preferences). Do not collect national ID numbers, student ID numbers (unless explicitly approved later), phone numbers, home addresses, or unrelated personal attributes.

### 1.2 Location & Device Sensor Privacy
- **PR-02 — No Continuous or Background Location Tracking:** Yoklama must never run continuous location tracking (`navigator.geolocation.watchPosition`), background geofencing, or silent periodic location polling.
- **PR-03 — Action-Scoped Location Verification Only:** If proximity verification is enabled in Phase 06, location permission may be requested solely during an explicit user-initiated attendance action (check-in or check-out).
- **PR-04 — Do Not Persist Exact User GPS Coordinates:** Exact latitude, longitude, accuracy radius, or reverse-geocoded addresses must **never** be persisted in PostgreSQL, Supabase Storage, or client storage. Only a transient distance calculation (and, if needed, a coarse verification flag) may be evaluated during the attendance action.
- **PR-05 — No Precise Coordinates in Logs or Analytics:** Application logs, server request logs, audit logs, error monitors, and analytics payloads must never contain exact user GPS coordinates.
- **PR-06 — Camera Access Only During QR Scanning:** Browser camera permission (`getUserMedia`) may be requested only when the user explicitly activates QR scanning on the scanner screen.
- **PR-07 — Immediate Camera Stream Shutdown:** Active camera `MediaStreamTrack`s must be stopped immediately upon successful QR decode, scan error, manual cancellation, route navigation away from `/attendance/scan`, or tab unmount/backgrounding.
- **PR-08 — Never Upload or Store Camera Frames:** QR decoding must execute strictly client-side in the browser. Camera frames, snapshots, or video streams must never be uploaded, logged, or stored.
- **PR-09 — No Unnecessary Device Permissions:** Yoklama must never request microphone, contacts, SMS, call logs, calendar, Bluetooth scanning, or other unrelated device permissions.

### 1.3 Live Workshop Social Presence Privacy
- **PR-10 — Restricted Live Presence Visibility:** Live workshop presence must be visible **only** to authenticated, authorized active team members—never publicly accessible on the open internet or to deactivated accounts.
- **PR-11 — Minimal Public Workshop Fields:** Within the live workshop scene and active member list/search, each checked-in member's visible data is strictly limited to:
  - Display name
  - Pixel-art avatar configuration
  - Canonical department name
  - Neutral captain indicator (without special positioning, crowns, or larger avatar size)
- **PR-12 — No Public Personal Attendance or Economy Data:** The live workshop, search, and member-facing views must **never** publicly expose:
  - Absent members or historical attendance records
  - Check-in/check-out timestamps or session durations
  - Unit memberships
  - Personal coin balances or transaction histories
  - Owned cosmetic inventory or performance statistics

### 1.4 Day-Based Reporting & Organizational Hierarchy Privacy
- **PR-13 — Day-Based Standard Captain Reports:** Standard captain dashboards, charts, weekly reports, and monthly PDF reports must count **distinct attendance days** (`Europe/Istanbul` calendar days), not total hours or raw session counts. Multiple sessions on the same calendar day count as a single attendance day. Individual session durations must not appear in standard reports (raw timestamps/durations remain restricted internally for attendance verification, correction, and future coin calculation).
- **PR-14 — Strict Role Hierarchy & Access Boundaries:** Preserve the four-role organizational hierarchy (`Team → Departments → Units → Members`):
  - `member`: Sees own personal data and public live workshop presence only; zero captain panel access.
  - `unit_captain`: Sees only authorized unit members within the weekly reporting window; no monthly reports, no PDF archive, no detailed session records, no global QR rotation, no audit logs, and no peer/higher captain attendance visibility.
  - `department_captain`: Sees only their managed department (including unassigned department members and subordinate unit captains), weekly & monthly day-based reports, and department-scoped day-based PDF archive; excluded from other departments, detailed session logs, global QR rotation, audit logs, peer department captains, team captain attendance, and restricted legacy duration archives.
  - `team_captain`: Holds authorized team-wide operational scope (detailed session records, global QR rotation, organization management, audit logs, system settings, team-wide day-based reports, and restricted legacy archive access).
  - Multi-unit members must be deduplicated in department/team day totals and active workshop lists.
- **PR-15 — No Automatic Disciplinary Decisions:** Standard reports must use alphabetical ordering and neutral visual indicators (never red absence alerts or performance scores). Attendance data must never trigger automatic warnings, penalties, or membership removal.
- **PR-16 — No Competitive or Surveillance Mechanics:** Yoklama must not introduce attendance leaderboards, rankings, XP, levels, badges, streaks, or public attendance comparisons. Rewards remain strictly cosmetic with equal starting conditions.

### 1.5 Development & Testing Data Hygiene
- **PR-17 — Synthetic Data Only in Development & Testing:** All local development, demo builds (`NEXT_PUBLIC_DEMO_MODE="true"`), staging databases, seed scripts, and automated tests must use synthetic placeholder identities and clearly labeled demo records only.
- **PR-18 — No Real Personal Data in GitHub or AI Tools:** Real team member names, emails, attendance logs, PDF reports, credentials, or production database dumps must **never** be committed to GitHub, attached to issues/PRs, or pasted into AI development tools.

---

## 2. Proposed Requirements & Pending Decisions (Awaiting Team / User Approval)

> **Important:** The items below are **proposed governance, privacy, and compliance measures**. They are **NOT** yet approved or implemented. Each item requires explicit team/user decision prior to Phase 04–14 implementation.

### PD-01 — Captain Multi-Factor Authentication (MFA) *(Proposed — Pending Approval)*
- **Proposal:** Require TOTP/authenticator-based MFA for `team_captain` (and optionally `department_captain` and `unit_captain`) accounts once Supabase Auth is implemented in Phase 05.
- **Decision Needed:** Which roles require mandatory MFA vs. optional MFA, and what recovery procedure applies if a captain loses their authenticator device.

### PD-02 — Expiring Account Invitation Links *(Proposed — Pending Approval)*
- **Proposal:** Keep registration strictly invitation-only via single-use, time-limited invitation links (e.g., 24–72 hour expiration) issued by authorized administrators (`team_captain`), with invitation audit logging.
- **Decision Needed:** Exact invitation TTL, allowed inviter roles, and email domain restrictions (if any).

### PD-03 — Attendance Correction & Appeal Procedures *(Proposed — Pending Approval)*
- **Proposal:** Define a transparent process allowing members to request review of missing/unresolved attendance sessions (`needs_review`) without penalty, with authorized captain corrections requiring a written reason recorded in immutable audit logs.
- **Decision Needed:** Who can submit/approve corrections per role tier, lookback window for corrections, and whether members receive notifications when their record is edited.

### PD-04 — Alternative Attendance Verification When Devices Fail *(Proposed — Pending Approval)*
- **Proposal:** Establish a fair fallback workflow when a member's phone battery dies, camera fails, or indoor GPS/network signal is unavailable (e.g., captain-assisted audited check-in/out or temporary manual verification).
- **Decision Needed:** Approved fallback mechanism that preserves fairness without creating QR-bypass loopholes.

### PD-05 — Daily Coin Earning Limits *(Proposed — Pending Approval)*
- **Proposal:** Define a server-enforced daily coin cap alongside the coin earning formula (Phase 09) so forgotten check-outs or extended stays cannot cause disproportionate coin accumulation or encourage unhealthy overwork.
- **Decision Needed:** Coin earning formula, minimum session duration (if any), and daily/weekly cap values.

### PD-06 — Data Retention & Deletion Periods *(Proposed — Pending Approval)*
- **Proposal:** Define concrete retention lifetimes for:
  - Raw attendance check-in/check-out sessions (e.g., current academic year / competition season + grace period)
  - Archived monthly day-based PDF reports and legacy duration archives
  - Audit logs
  - Coin ledgers and inactive accounts
- **Decision Needed:** Exact retention durations and automated vs. manual anonymization/deletion schedule.

### PD-07 — Account Deactivation & Session Revocation *(Proposed — Pending Approval)*
- **Proposal:** When a member leaves the team or changes role, support immediate account deactivation (preserving anonymized/minimal historical integrity where required), instant revocation of active auth sessions/refresh tokens, and immediate removal from Realtime channels and captain scopes.
- **Decision Needed:** Offboarding trigger timeline, data anonymization vs. deletion upon departure, and captain handover protocol.

### PD-08 — Live Presence Privacy Safeguards *(Proposed — Pending Approval)*
- **Proposal:** Evaluate whether live workshop presence should include automatic stale-session expiry (so forgotten check-outs do not show a member "in workshop" overnight) and/or an optional privacy setting if the team decides members may limit live display.
- **Decision Needed:** Stale active-session auto-timeout duration and whether presence visibility is uniform for all checked-in members or user-configurable.

### PD-09 — KVKK Legal Basis & Privacy Notice (`Aydınlatma Metni`) *(Proposed — Pending Approval)*
- **Proposal:** Under Turkish Personal Data Protection Law No. 6698 (**KVKK**), draft and display a clear `Aydınlatma Metni` during onboarding/login explaining what personal data is collected, processing purposes, legal basis (e.g., explicit consent under Art. 5/1 vs. legitimate interest/organizational necessity under Art. 5/2), retention periods, and data subject rights under Art. 11.
- **Decision Needed:** Legal/university club counsel review of the applicable KVKK legal basis and final Turkish text for the privacy notice.

### PD-10 — Data Controller Responsibilities (`Veri Sorumlusu`) *(Proposed — Pending Approval)*
- **Proposal:** Formally designate the responsible data controller entity/contact point (e.g., team leadership / university club administration) responsible for KVKK Article 11 data subject requests (access, correction, deletion), authorization reviews, and compliance oversight.
- **Decision Needed:** Official designated data controller identity and contact email/channel.

### PD-11 — International Data Transfer Assessment *(Proposed — Pending Approval)*
- **Proposal:** Assess hosting regions for Supabase (PostgreSQL, Auth, Storage) and Vercel under KVKK Article 9 (cross-border transfer of personal data). Prefer EU/closest compliant regions and verify whether explicit consent, standard contractual clauses (`Standart Sözleşme`), or alternative local hosting is required.
- **Decision Needed:** Approved cloud regions and KVKK Art. 9 compliance approach before provisioning Phase 04 production databases.

### PD-12 — Security Incident Response Procedures *(Proposed — Pending Approval)*
- **Proposal:** Establish a lightweight incident response runbook covering containment (key rotation, session revocation, maintenance mode), impact assessment, internal escalation, user notification, and KVKK Personal Data Protection Board (`KVKK Kurumu`) breach notification obligations (within 72 hours where legally applicable).
- **Decision Needed:** Designated incident responders, escalation contacts, and approval of response timelines.
