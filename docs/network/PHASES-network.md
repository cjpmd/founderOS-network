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
- [ ] **Review: data model, RLS tests and sign-in** ← you are here

## Phase 3: Public site
- [ ] All public routes with markdown content
- [ ] `/join` page (QR-friendly)
- [ ] Policy pages with `TODO-LEGAL` placeholders
- [ ] axe checks passing

## Phase 4: Co-founders and roles board ⏸
- [ ] Profile editor and visibility toggle
- [ ] Browse with filters and ranking
- [ ] Intro requests with rate limit, expiry and mutual reveal
- [ ] Matching nights, attendee sheet, trial sprints and outcomes
- [ ] Roles board with moderation, applications and notices
- [ ] Reports and moderation queue
- [ ] E2E tests for intros and roles
- [ ] **Review: co-founder matching works end to end**

## Phase 5: Credit-bearing projects and placements ⏸
- [ ] Module registration (academic and university admin)
- [ ] Student module enrolment and academic confirmation
- [ ] Brief posting, IP check hold for staff ventures, moderation
- [ ] Matcher (spec section 8) with reasons
- [ ] Academic approval screen; allocation modes
- [ ] Agreement generation and three-way acceptance; safety checklist
- [ ] Check-ins, flags, founder feedback (not a grade)
- [ ] Completion, credential claim, Open Badges 2.0 JSON export
- [ ] Applied-learning register and export per university
- [ ] Capacity limits
- [ ] E2E test for the whole placement flow
- [ ] **Review: placements work end to end**

## Phase 6: Skills exchange, events, stories, funders, support
- [ ] Expert application, approval, requests, manual matching, hours ledger
- [ ] Events with registration, waitlist, `.ics`, mocked reminders
- [ ] Stories with sign-off and IP gates, YouTube (nocookie) embeds, captions check
- [ ] Funder interest form and event-only access
- [ ] Support referral form routing to the CfE

## Phase 7: Admin, metrics, privacy tools
- [ ] Admin console, audit log
- [ ] Metrics pages with suppression and CSV export (admin and university admin)
- [ ] Data export and account deletion; inactivity job (mocked emails)
- [ ] `data-map.md` and `dpia-outline.md`

## Phase 8: Hardening and handoff ⏸
- [ ] Full test suite green; accessibility pass; mobile pass
- [ ] Performance check on public pages
- [ ] `HANDOFF.md`: Supabase project, email provider and domain, DNS, hosting, legal pages, DPIA, logo permissions, real admins, domain allow-list confirmation
- [ ] **Review: ready for you to launch**
