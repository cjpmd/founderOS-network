# PHASES: Founder Network website

Status: **in progress** · Follows `SPEC-network.md`. ⏸ marks a review checkpoint where building stops until you approve.

## Phase 0: Spec and plan ⏸
- [x] `SPEC-network.md` written
- [x] `PHASES-network.md` written
- [x] **Review: spec approved (2026-12-08); defaults accepted; name to change later**

## Phase 1: Project skeleton
- [x] Next.js + TypeScript + Tailwind app; lint, Vitest, Playwright set up
- [x] Supabase local setup (`supabase/`), `.env.example`, CI workflow (lint, typecheck, unit, RLS and E2E tests, axe, FCA phrase guard)
- [x] `config/site.ts` (name), `config/universities.ts` (domains), feature flag `FOUNDEROS_INTEGRATION_ENABLED=false`
- [x] Layout, navigation, footer, design tokens, base components
- [x] Mocked email (database `outbox`) and `/dev/outbox`

## Phase 2: Data model and auth ⏸
- [x] Migrations for every table in spec section 5
- [x] RLS policies and RLS tests (spec section 9)
- [x] Magic-link sign-in, domain allow-list, 18+ confirmation, graduate route
- [x] Role requests and approvals (academic, university admin, expert, funder)
- [x] Seed data (fictional)
- [x] **Review: data model, RLS tests and sign-in** (approved 2026-12-08)

## Phase 3: Public site
- [x] All public routes with markdown content
- [x] `/join` page (QR-friendly)
- [x] Policy pages with `TODO-LEGAL` placeholders
- [x] axe checks passing

## Phase 4: Co-founders and roles board ⏸
- [x] Profile editor and visibility toggle
- [x] Browse with filters and ranking
- [x] Intro requests with rate limit, expiry and mutual reveal
- [x] Matching nights, attendee sheet, trial sprints and outcomes
- [x] Roles board with moderation, applications and notices
- [x] Reports and moderation queue
- [x] Flow tests for intros, sprints and roles (database level; browser tests need a running Supabase)
- [x] **Review: co-founder matching works end to end** (approved 2026-12-08)

## Phase 5: Credit-bearing projects and placements ⏸ ✅
- [x] Module registration (academic and university admin)
- [x] Student module enrolment and academic confirmation
- [x] Brief posting, IP check hold for staff ventures, moderation
- [x] Matcher (spec section 8) with reasons
- [x] Academic approval screen; allocation modes
- [x] Agreement generation and three-way acceptance; safety checklist
- [x] Check-ins, flags, founder feedback (not a grade)
- [x] Completion, credential claim, Open Badges 2.0 JSON export
- [x] Applied-learning register and export per university
- [x] Capacity limits
- [x] Flow test for the whole placement journey (database level; browser tests need a running Supabase)
- [x] **Review: placements work end to end** (approved 2026-12-08)

## Phase 6: Skills exchange, events, stories, funders, support ✅
- [x] Expert application, approval, requests, manual matching, hours ledger
- [x] Events with registration, waitlist, `.ics`, mocked reminders
- [x] Stories with sign-off and IP gates, YouTube (nocookie) embeds, captions check
- [x] Funder interest form and event-only access
- [x] Support referral form routing to the CfE
- [x] **Review: Phase 6** (approved 2026-12-08)

## Phase 7: Admin, metrics, privacy tools
- [x] Admin console, audit log
- [x] Metrics pages with suppression and CSV export (admin and university admin)
- [x] Data export and account deletion; inactivity job (mocked emails)
- [x] `data-map.md` and `dpia-outline.md`
- [ ] **Review: Phase 7** ← you are here

## Phase 8: Hardening and handoff ⏸
- [ ] Full test suite green; accessibility pass; mobile pass
- [ ] Performance check on public pages
- [ ] `HANDOFF.md`: Supabase project, email provider and domain, DNS, hosting, legal pages, DPIA, logo permissions, real admins, domain allow-list confirmation
- [ ] **Review: ready for you to launch**
