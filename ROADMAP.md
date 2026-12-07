
# Yoklama — Development Roadmap

## Project Overview

- Project: Yoklama
- Target release: v1.0.0
- Platform: Responsive Web Application
- Estimated users: 100
- Estimated development period: 6–8 weeks
- Development approach: Phase-based development

---

## Phase 00 — GitHub & Project Management

- [x] 00.01 — Define GitHub organization
- [x] 00.02 — Create repository
- [ ] 00.03 — Configure team access and permissions
- [x] 00.04 — Create README.md
- [x] 00.05 — Create ROADMAP.md
- [ ] 00.06 — Set up GitHub Projects
- [x] 00.07 — Establish branch strategy
- [ ] 00.08 — Create issues, labels and milestones
- [ ] 00.09 — Define pull request and review rules
- [ ] 00.10 — Phase completion review

## Phase 01 — Requirements & System Design

- [x] 01.01 — Define project scope
- [ ] 01.02 — Stakeholder analysis
- [ ] 01.03 — Functional requirements
- [ ] 01.04 — Non-functional requirements
- [ ] 01.05 — User stories
- [ ] 01.06 — Use case diagrams
- [ ] 01.07 — Activity diagrams
- [ ] 01.08 — Sequence diagrams
- [ ] 01.09 — System architecture
- [ ] 01.10 — API endpoint planning
- [ ] 01.11 — Security requirements
- [ ] 01.12 — Finalize MVP scope

## Phase 02 — UI/UX & Pixel Art

- [x] 02.01 — Collect design references
- [ ] 02.02 — Photograph the physical workshop
- [x] 02.03 — Define color palette and typography
- [x] 02.04 — User flows
- [ ] 02.05 — Low-fidelity wireframes
- [ ] 02.06 — High-fidelity Figma designs
- [ ] 02.07 — Pixel-art workshop environment
- [ ] 02.08 — Base avatar designs
- [ ] 02.09 — Hair, clothing and accessory layers
- [x] 02.10 — Mobile and desktop designs
- [x] 02.11 — Interactive prototype
- [ ] 02.12 — Design review

## Phase 03 — Project Initialization

- [x] 03.01 — Verify Node.js and npm
- [x] 03.02 — Initialize Next.js
- [x] 03.03 — Configure TypeScript
- [x] 03.04 — Configure Tailwind CSS
- [x] 03.05 — Install shadcn/ui
- [x] 03.06 — Establish folder structure
- [ ] 03.07 — Configure ESLint and Prettier (ESLint configured and passing; Prettier not configured)
- [ ] 03.08 — Environment variables (`NEXT_PUBLIC_DEMO_MODE` configured; `.env.example` and backend variables pending)
- [x] 03.09 — Application routing
- [x] 03.10 — Sidebar, navbar and layouts
- [x] 03.11 — Dark/light theme
- [ ] 03.12 — Local testing and pull request (local browser verification passed; pull request not yet opened/merged)

### Phase 03 Frontend Prototype Modules (Mock / In-Memory UI Only)

> Note: The frontend screens below are complete interactive UI implementations backed by in-memory mock data and client-side demo state. Real database schemas, server-side authentication, RLS policies, Realtime sync, and backend APIs remain pending in Phases 04–11.

- [x] 03.13 — Member frontend screens: Dashboard, Onboarding, Live Workshop, QR Scanner UI, Avatar Editor, Shop, Inventory, Settings (mock UI)
- [x] 03.14 — Captain frontend screens: Overview, Member Management, Attendance Records, Weekly QR Management, Reports, PDF Archive, Audit Logs, Captain Settings (mock UI)
- [x] 03.15 — Client-side monthly PDF report generation and archive viewing with `pdf-lib` and Geist TTF fonts (mock data)
- [x] 03.16 — Responsive layout and interaction verification across mobile, tablet and desktop viewports

### Phase 03 Pre-Backend Demo Refinements

#### Login Design v1.1
- [x] Two-panel horizontal desktop login container and responsive mobile layout matching `docs/design/v1.1/login-reference.png`
- [x] Vector red/white calendar-checkmark illustration and Yoklama branding panel (Light & Dark modes)
- [x] Compact `IS_DEMO_MODE`-gated demo account selector (hidden in normal production builds)
- [ ] Real authentication, password reset flow and backend session integration (deferred to Phase 05)

#### Demo 01 — Organization, Privacy & Day-Based Reporting
- [x] Unified root-level in-memory demo state (`MemberAvatarProvider`) preserving per-account avatar, coin balance and inventory across member and captain shells
- [x] Four-role organizational hierarchy (`member`, `unit_captain`, `department_captain`, `team_captain`) with `Team → Departments → Units → Members` canonical mock structure
- [x] Centralized frontend access-scope helpers enforcing unit, department and team visibility boundaries and protecting peer/higher captain attendance records (frontend prototype only)
- [x] Shared live workshop attendance integration via Demo QR check-in/check-out with single-session deduplication for multi-unit members
- [x] Privacy-focused day-based attendance reporting (weekly & monthly distinct attendance days, alphabetical ordering, neutral indicators, scoped day-based monthly PDFs, restricted legacy archive separation)
- [ ] Backend database persistence, server-side authorization and Row Level Security enforcement (deferred to Phases 04–05 & 11)

#### Demo 02 — Avatar, Shop & Inventory Experience
- [x] Shop item try-on modal ("Üzerimde Dene") composing preview items onto the active user's current avatar without modifying saved state
- [x] Live avatar preview synchronized across navbar, sidebar, purchase confirmation, purchase result, inventory, avatar editor and live workshop
- [x] Purchase confirmation, insufficient balance handling, immediate equip ("Hemen Kuşan") and SPA demo account switching
- [ ] Server-side coin economy, atomic purchase API and final pixel-art cosmetic assets (deferred to Phases 02 & 08–10)

#### Demo 03 — Final Frontend Refinements & Integration Testing
- [x] Live workshop active-only Turkish case-insensitive member search, canonical department filter, clear actions and neutral empty state without exposing absent members, unit memberships, timestamps, durations, coins or inventory
- [x] Find My Avatar ("Sen" indicator, subtle theme-compatible outline, "Karakterimi Bul" scroll/highlight action shown only when checked in) verified with 8, 25, 50 and 100 synthetic active members and non-overlapping dynamic check-in slots
- [x] Accessible Notification Panel (`role="dialog"`, Escape/outside-click/close, read/unread state, mark single/all read, exact empty state `"Henüz bildirimin yok."`, `/settings` preference sync, per-account isolation, `IS_DEMO_MODE` gating)
- [x] Upcoming workshop activity cards audit confirming purely informational rows with no misleading chevrons or nonfunctional buttons
- [x] Privacy regression review and demo-mode consistency verification across both Demo Mode (`NEXT_PUBLIC_DEMO_MODE="true"`) and Normal Production builds
- [x] Full real-Chrome integration tests (member journey, all 3 captain journeys, account isolation, PDF blob generation) and responsive audit across 17 routes × 9 viewports (`320`–`1920px`) × Light & Dark modes (0 overflow, 0 broken images, 0 console/hydration errors)
- [ ] Team demonstration feedback, frontend approval and Phase 03 pull request merge

## Phase 04 — Database Architecture

- [ ] 04.01 — Create Supabase project
- [ ] 04.02 — PostgreSQL fundamentals
- [ ] 04.03 — Entity relationship diagram
- [ ] 04.04 — Database schema
- [ ] 04.05 — Primary and foreign keys
- [ ] 04.06 — Constraints and indexes
- [ ] 04.07 — SQL migrations
- [ ] 04.08 — Seed data
- [ ] 04.09 — Row Level Security policies
- [ ] 04.10 — Supabase client integration
- [ ] 04.11 — CRUD operations
- [ ] 04.12 — Database testing

## Phase 05 — Authentication & Authorization

- [ ] 05.01 — Supabase Auth setup
- [ ] 05.02 — Registration and invitation strategy
- [ ] 05.03 — Login page
- [ ] 05.04 — Logout functionality
- [ ] 05.05 — Session management
- [ ] 05.06 — Password reset
- [ ] 05.07 — Member and Captain roles
- [ ] 05.08 — Protected routes
- [ ] 05.09 — Server-side authorization
- [ ] 05.10 — Profile and onboarding
- [ ] 05.11 — Authentication testing

## Phase 06 — QR Attendance System

- [ ] 06.01 — QR code generation
- [ ] 06.02 — Workshop QR configuration
- [ ] 06.03 — Camera permissions
- [ ] 06.04 — QR scanner integration
- [ ] 06.05 — QR validation API
- [ ] 06.06 — Check-in API
- [ ] 06.07 — Check-out API
- [ ] 06.08 — Active session validation
- [ ] 06.09 — Attendance duration calculation
- [ ] 06.10 — Fraud prevention
- [ ] 06.11 — Forgotten check-out management
- [ ] 06.12 — Manual correction infrastructure
- [ ] 06.13 — Physical device testing

## Phase 07 — Live Pixel Workshop

- [ ] 07.01 — Workshop background integration
- [ ] 07.02 — Pixel-art rendering
- [ ] 07.03 — Avatar component
- [ ] 07.04 — Avatar positioning
- [ ] 07.05 — Active members API
- [ ] 07.06 — Supabase Realtime integration
- [ ] 07.07 — Check-in avatar updates
- [ ] 07.08 — Check-out avatar removal
- [ ] 07.09 — Member name labels
- [ ] 07.10 — Crowded workshop layout
- [ ] 07.11 — Realtime performance testing

## Phase 08 — Avatar Customization

- [ ] 08.01 — Avatar asset standards
- [ ] 08.02 — Base character assets
- [ ] 08.03 — Hair assets
- [ ] 08.04 — Clothing assets
- [ ] 08.05 — Accessory assets
- [ ] 08.06 — Layered rendering system
- [ ] 08.07 — Avatar editor
- [ ] 08.08 — Live avatar preview
- [ ] 08.09 — Avatar persistence API
- [ ] 08.10 — Workshop integration
- [ ] 08.11 — Avatar combination testing

## Phase 09 — Coin Economy

- [ ] 09.01 — Define coin earning rules
- [ ] 09.02 — Duration-to-coin algorithm
- [ ] 09.03 — Coin balance system
- [ ] 09.04 — Transaction history
- [ ] 09.05 — Check-out integration
- [ ] 09.06 — Server-side coin calculation
- [ ] 09.07 — Duplicate reward prevention
- [ ] 09.08 — Coin adjustment rules
- [ ] 09.09 — Coin balance interface
- [ ] 09.10 — Economy testing

## Phase 10 — Shop & Inventory

- [ ] 10.01 — Cosmetic item catalog
- [ ] 10.02 — Item categories
- [ ] 10.03 — Item pricing
- [ ] 10.04 — Shop interface
- [ ] 10.05 — Purchase API
- [ ] 10.06 — Balance validation
- [ ] 10.07 — Atomic purchase transactions
- [ ] 10.08 — Inventory interface
- [ ] 10.09 — Equip owned items
- [ ] 10.10 — Avatar editor integration
- [ ] 10.11 — Purchase and inventory testing

## Phase 11 — Captain Dashboard

- [ ] 11.01 — Captain layout
- [ ] 11.02 — Member list
- [ ] 11.03 — Attendance records
- [ ] 11.04 — Date range filtering
- [ ] 11.05 — Member filtering
- [ ] 11.06 — Visit frequency statistics
- [ ] 11.07 — Attendance duration statistics
- [ ] 11.08 — Charts and reports
- [ ] 11.09 — Manual attendance corrections
- [ ] 11.10 — Audit logs
- [ ] 11.11 — CSV export
- [ ] 11.12 — Authorization testing

## Phase 12 — Integration & Responsive UI

- [ ] 12.01 — Module integration
- [ ] 12.02 — Unified navigation
- [ ] 12.03 — Mobile responsiveness
- [ ] 12.04 — Tablet responsiveness
- [ ] 12.05 — Desktop responsiveness
- [ ] 12.06 — Loading states
- [ ] 12.07 — Empty states
- [ ] 12.08 — Error states
- [ ] 12.09 — Toast notifications
- [ ] 12.10 — Theme consistency
- [ ] 12.11 — Accessibility
- [ ] 12.12 — Performance optimization

## Phase 13 — Testing & Security

- [ ] 13.01 — Test plan
- [ ] 13.02 — Vitest setup
- [ ] 13.03 — Unit tests
- [ ] 13.04 — Integration tests
- [ ] 13.05 — Playwright setup
- [ ] 13.06 — End-to-end tests
- [ ] 13.07 — Authentication security
- [ ] 13.08 — RLS security testing
- [ ] 13.09 — QR abuse testing
- [ ] 13.10 — Coin manipulation testing
- [ ] 13.11 — Concurrent request testing
- [ ] 13.12 — XSS, injection and CSRF prevention
- [ ] 13.13 — Rate limiting
- [ ] 13.14 — Load testing
- [ ] 13.15 — GitHub Actions CI
- [ ] 13.16 — Bug fixes and regression testing

## Phase 14 — Deployment & Pilot Release

- [ ] 14.01 — Vercel project setup
- [ ] 14.02 — Preview deployment
- [ ] 14.03 — Production environment variables
- [ ] 14.04 — Production database
- [ ] 14.05 — Database migrations
- [ ] 14.06 — Domain and HTTPS
- [ ] 14.07 — Production build
- [ ] 14.08 — Pilot user onboarding
- [ ] 14.09 — Physical QR installation
- [ ] 14.10 — Real-world testing
- [ ] 14.11 — User feedback
- [ ] 14.12 — Pilot bug fixes
- [ ] 14.13 — Release candidate

## Phase 15 — Production & Maintenance

- [ ] 15.01 — Production readiness review
- [ ] 15.02 — GitHub Release v1.0.0
- [ ] 15.03 — CHANGELOG.md
- [ ] 15.04 — Full team onboarding
- [ ] 15.05 — User documentation
- [ ] 15.06 — Error monitoring
- [ ] 15.07 — Backup and restore strategy
- [ ] 15.08 — Usage and cost monitoring
- [ ] 15.09 — Bug reporting
- [ ] 15.10 — Maintenance plan
- [ ] 15.11 — New cosmetic content
- [ ] 15.12 — Future release planning

---

## Development Workflow

1. Learn
2. Plan
3. Create issue
4. Create branch
5. Implement
6. Test
7. Commit and push
8. Open pull request
9. Review and merge
10. Document
11. Complete phase

## Definition of Done

A task is complete when:

- Requirements are satisfied.
- Implementation is tested.
- Security and privacy requirements are met.
- Code is reviewed.
- Pull request is merged.
- Documentation is updated.

## Project Principles

- Privacy and security by design
- Equal starting conditions
- No competitive rankings
- No leaderboards
- No levels, XP, badges or streaks
- Cosmetic-only rewards

## Security & Privacy Documentation

Reference documents guiding Phases 04–15 (documentation baselines only; backend security controls and pending governance decisions remain unimplemented until verified in their respective phases):

- [Threat Model](docs/security/THREAT_MODEL.md)
- [Privacy Requirements](docs/security/PRIVACY_REQUIREMENTS.md)
- [Security Checklist](docs/security/SECURITY_CHECKLIST.md)

## Pending Decisions

- QR fraud prevention strategy
- User invitation strategy
- Forgotten check-out rules
- Minimum attendance duration threshold
- Avatar asset dimensions
- Coin earning rate
- Cosmetic item pricing
- Production hosting plan

---

Roadmap Version: 1.0
