# SPEC: Founder Network website

Status: **approved 2026-12-08** · Source: `docs/network/BRIEF-network.md` (Part A) · Repo: `cjpmd/founderOS-network`

Working name: **Tayside Founder Network** (stored in `config/site.ts`, so it can change in one place).

---

## 1. Scope

### In scope (Stage 1)
Public website plus a members area, covering six services:

| # | Service | What a user can do |
|---|---|---|
| 1 | Skills exchange | Experts register and offer hours; founders request help; admin matches by hand |
| 2 | Funder connection | Funders register interest and attend events. No investment listings anywhere |
| 3 | Talent & co-founders | Member profiles, mutual opt-in introductions, matching nights, trial sprints, roles board |
| 4 | Credit-bearing projects & placements | Module leaders register modules; founders post briefs; matching; module-leader approval; three-way agreement; check-ins; completion; credential export |
| 5 | Hands-on support | Signposting to the CfE and partners (content pages and a referral form) |
| 6 | Founder stories | Episodes, clips and written profiles, with sign-off and IP checks before publishing |

Plus: events, admin console, metrics, policy pages.

### Out of scope
- Anything in Part B of the brief (built in the founderOS app repo).
- Payments of any kind.
- Open messaging between members (introductions only).
- Issuing badges directly (we export Open Badges data for the university's own tool).
- Sending real emails during development (mocked; see section 11).

---

## 2. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | One codebase for the public pages (static, fast, good SEO) and the members area (server-rendered, authenticated) |
| Styling | **Tailwind CSS** with a small component set (buttons, cards, forms, tables) | Quick to build, easy to keep consistent and accessible |
| Database & auth | **Supabase** (Postgres, row-level security, email magic links) | Strong RLS for privacy rules; magic links suit university emails |
| Content | Markdown in `content/` for static pages; database tables for stories, events and anything admins edit | Copy editable without a developer |
| Email | `EmailSender` interface with a **mock** that writes to an `outbox` table and a dev page at `/dev/outbox`. A real provider (for example Resend) is wired up later in `HANDOFF.md` | Hard limit: no real sends |
| Testing | **Vitest** (unit), **Playwright** (end to end), **pgTAP or SQL tests** for RLS, **axe** for accessibility | Brief requires RLS, flow and accessibility tests |
| Hosting | Not deployed. `HANDOFF.md` covers Netlify or Vercel | Hard limit: no production deploys |

Local development runs with the Supabase CLI (`supabase start`), so no cloud project or keys are needed until handoff.

---

## 3. Roles and permissions

One person can hold several roles. Roles live in a `user_roles` table and are checked in RLS policies.

| Role | Who | Key permissions |
|---|---|---|
| `member` | Any verified student, staff member or approved graduate of a member university, 18+ | Own profile; browse visible profiles, roles and briefs; send intro requests; apply for roles; register for events |
| `founder` | Member with a venture | Post roles and briefs; accept or decline applications; request expert help |
| `expert` | Approved expert (university staff or partner firm) | Own expert profile; see expert requests assigned to them; log hours |
| `academic` | Module leader or placement coordinator, approved by their university admin | Register modules; see suggested matches for their modules; approve placements; confirm student enrolment; mark placements complete |
| `university_admin` | Named contact at each member university | Approve academics and graduates for their university; see their university's placements, register and metrics |
| `funder_partner` | Approved funder | Register for events only. **No access to profiles, briefs or ventures** |
| `admin` | Network team | Moderation, matching, stories workflow, events, metrics, audit log |

Anonymous visitors see public pages only.

---

## 4. Identity and eligibility

- **Sign-in:** email magic link (Supabase Auth).
- **Domain allow-list** in `config/universities.ts`: each university has staff and student domains (for example `dundee.ac.uk`; `abertay.ac.uk`; `st-andrews.ac.uk`). Exact student subdomains to be confirmed (open question Q3).
- **Graduates** without a university address apply with a non-university email and their graduation year. They go to the `university_admin` approval queue.
- **18+ confirmation** at sign-up (required checkbox). No date of birth is stored.
- **Academics** sign in with a staff address and request the `academic` role. Their university admin approves.
- **Experts from partner firms** apply through the expert form with a firm email and are approved by an admin.
- **Funders** apply through the funder form and are approved by an admin.

---

## 5. Data model

All tables have `id uuid`, `created_at`, `updated_at`. Personal data columns are noted (PD). RLS is on for every table.

### People
- **`profiles`** (PD): `user_id`, `display_name`, `university_id`, `affiliation` (student / staff / graduate / partner), `course_or_role`, `bio`, `links jsonb`, `skills text[]`, `looking_for` (co_founder / join_venture / early_hire / internship / none), `sectors text[]`, `hours_per_week`, `visible_in_browse bool default false`, `adult_confirmed_at`, `last_active_at`.
- **`user_roles`**: `user_id`, `role`, `university_id` (for academic and university_admin), `status` (pending / approved / revoked), `approved_by`.
- **`universities`**: `name`, `short_name`, `staff_domains text[]`, `student_domains text[]`, `is_member bool`.

### Co-founders and roles
- **`ventures`**: `name`, `one_liner`, `university_id`, `stage`, `is_staff_venture bool`, `ip_check_cleared bool`, `ip_checked_by`, `ip_checked_at`, `owner_user_id`.
- **`venture_members`**: `venture_id`, `user_id`, `role_title`.
- **`intro_requests`**: `from_user`, `to_user`, `note`, `status` (pending / accepted / declined / expired), `responded_at`. Contact details become visible only when `status = accepted` (enforced in RLS and a view).
- **`matching_events`**: links `events` to attendees for matching nights.
- **`trial_sprints`**: `member_ids uuid[]`, `event_id`, `starts_on`, `ends_on`, `outcome` (continuing / stopped / pending).
- **`roles_posts`**: `venture_id`, `title`, `description`, `type` (co_founder / early_hire / internship / project), `commitment`, `pay` (paid / unpaid / equity), `skills text[]`, `closes_on`, `moderation_status`.
- **`role_applications`** (PD): `role_post_id`, `user_id`, `note`, `status`.
- **`reports`**: `target_type`, `target_id`, `reason`, `reported_by`, `status`.

### Credit-bearing projects and placements
- **`modules`**: `university_id`, `code`, `title`, `credits`, `level` (UG1–UG4 / PG), `semester`, `starts_on`, `ends_on`, `student_hours`, `assessment_type` (report / consultancy / design_output / reflective_log / software / other), `learning_outcomes text[]`, `skills_students_bring text[]`, `places`, `allow_cross_university bool`, `allocation_mode` (student_applies / leader_allocates), `owner_academic_id`, `is_example bool`.
- **`module_enrolments`** (PD): `module_id`, `user_id`, `confirmed_by_academic bool`.
- **`briefs`**: `venture_id`, `title`, `problem`, `deliverable`, `brief_type` (financial_model / market_sizing / legal_research / brand_ux / software_prototype / regulatory_pathway / consultancy_report / internship / other), `hours`, `window_start`, `window_end`, `confidentiality` (open / members / nda), `contact_user_id`, `ip_position` (default_licence / other), `ip_position_note`, `status` (draft / awaiting_ip_check / open / placed / closed), `moderation_status`.
- **`match_suggestions`**: `brief_id`, `module_id`, `score`, `reasons text[]`, `status` (suggested / dismissed / approved).
- **`placements`**: `brief_id`, `module_id`, `student_user_id`, `academic_id`, `status` (proposed / approved / agreement_pending / live / completed / withdrawn), `approved_at`.
- **`placement_agreements`**: `placement_id`, `template_version`, `body_snapshot`, `accepted_by_student_at`, `accepted_by_venture_at`, `accepted_by_academic_at`, `safety_checklist jsonb`.
- **`placement_checkins`** (PD): `placement_id`, `stage` (start / mid / end), `by_role`, `responses jsonb`, `submitted_at`.
- **`placement_feedback`**: `placement_id`, `founder_rating 1–5`, `comments`. **Not a grade.**
- **`credentials`**: `placement_id`, `user_id`, `credential_key` (startup_financial_analysis / market_research / legal_research / design_thinking / startup_consulting / entrepreneurship_placement), `claimed_at`, `exported_at`.

### Skills exchange
- **`experts`** (PD): `user_id`, `organisation`, `expertise_tags text[]` (mapped to the five CfE pillars), `hours_per_term`, `formats text[]`, `coi_declaration`, `coi_confirmed bool`, `status`.
- **`expert_requests`**: `venture_id`, `requested_by`, `need`, `pillar`, `status`, `assigned_expert_id`.
- **`expert_hours`**: `expert_id`, `request_id`, `hours`, `giver_university_id`, `receiver_university_id`, `logged_on`.

### Events, stories, funders, ops
- **`events`**: `type` (matching_night / founder_trek / showcase / workshop), `title`, `starts_at`, `venue`, `capacity`, `audiences text[]`.
- **`event_registrations`** (PD): `event_id`, `user_id` or `guest_email`, `status` (registered / waitlist / cancelled).
- **`stories`**: `title`, `type` (episode / clip / written), `venture_id`, `youtube_id`, `transcript`, `summary`, `tags`, `founder_signoff bool`, `founder_signoff_by`, `founder_signoff_at`, `status` (draft / ready / published).
- **`funder_interest`** (PD): `name`, `organisation`, `email`, `type`, `message`, `status`.
- **`support_referrals`** (PD): `user_id`, `need`, `routed_to`, `status`.
- **`outbox`**: mocked emails (`to`, `subject`, `body`, `template`, `created_at`).
- **`audit_log`**: `actor`, `action`, `target_type`, `target_id`, `meta jsonb`.

---

## 6. Routes

### Public
`/` · `/how-it-works` · `/founders` · `/co-founders` (explainer only) · `/projects` (explainer only) · `/academics` · `/experts` · `/universities` · `/funders` · `/stories` and `/stories/[slug]` · `/events` and `/events/[id]` · `/about` · `/privacy` · `/accessibility` · `/terms` · `/join`

### Members (signed in)
`/app` (dashboard) · `/app/profile` · `/app/people` (browse) · `/app/intros` · `/app/roles` and `/app/roles/new` · `/app/projects` (open briefs for the student's modules) · `/app/briefs/new` (founders) · `/app/placements` and `/app/placements/[id]` · `/app/experts/request` · `/app/events` · `/app/credentials`

### Academic
`/app/academic/modules` and `/new` · `/app/academic/matches` · `/app/academic/placements` · `/app/academic/enrolments`

### University admin
`/app/university` (approvals, placements, applied-learning register, metrics for their university)

### Admin
`/admin` · `/admin/moderation` · `/admin/matching` (experts) · `/admin/stories` · `/admin/events` · `/admin/metrics` · `/admin/audit`

### Dev only
`/dev/outbox` (mocked emails; disabled in production builds)

---

## 7. Key flows

### 7.1 Co-founder introduction
1. Member completes their profile and turns on "visible in browse".
2. In `/app/people`, filters by skill, university, sector and what they're looking for. Ranking: complementary skills first, other universities boosted.
3. Sends an intro request with a note (limit 10 a week).
4. Recipient accepts or declines. On accept, both see each other's email and get an introduction email (mocked).
5. Requests expire after 21 days.

### 7.2 Matching night and trial sprint
1. Admin creates a `matching_night` event; members register.
2. Admin prints a "who's in the room" sheet (visible profiles of registered attendees only).
3. After the night, a pair or trio registers a trial sprint (2–4 weeks) and records the outcome at the end. A reminder is mocked.
4. On "continuing", members see the co-founder agreement and equity guidance page.

### 7.3 Roles board
Founder posts a role → admin moderation → visible to members → member applies → founder accepts or declines → contact details revealed on accept. Unpaid internships show the minimum wage guidance notice. Equity roles show the "take independent advice" notice.

### 7.4 Credit-bearing placement (end to end)
1. Academic registers a module (or the university admin does it for them).
2. Students add their modules in `/app/profile`; the academic confirms enrolment.
3. Founder posts a brief. If the venture is a staff venture, the brief is held at `awaiting_ip_check` until an admin records the IP check. Then admin moderation.
4. The matcher creates `match_suggestions` with a score and reasons (section 8).
5. Academic reviews suggestions for their modules and approves or dismisses. **Nobody is contacted before approval.**
6. Depending on the module's allocation mode, students apply or the academic allocates.
7. A placement is created, and an agreement is generated from the template.
8. Student, venture contact and academic each accept. The academic ticks the safety checklist if work is on site. The placement goes `live` only when all three have accepted.
9. Check-ins at start, midpoint and end. Missed check-ins or a non-responsive founder (no response for 10 working days) flag the placement to the academic.
10. Founder submits feedback (shown to the academic, labelled "not a grade").
11. Academic marks the placement complete.
12. Student claims the matching credential. The record is added to the applied-learning register and can be exported as Open Badges 2.0 JSON.

Limits: at most 2 live placements per venture per term; at most `places` per module.

### 7.5 Expert help
Founder requests help (need and pillar) → admin matches an expert → expert accepts → session happens → expert logs hours → hours appear in the per-university ledger.

### 7.6 Stories
Admin creates a story → links a venture → records founder sign-off (who, when) → if staff venture, IP check required → publish is allowed only when the checks pass. Captions are required for video (a checkbox confirming captions are on the YouTube video, plus a transcript field).

---

## 8. Matching logic (briefs to modules)

A rules-based score (0–100) with human-readable reasons. No AI in Stage 1 (simple, explainable, cheap).

| Factor | Weight | Rule |
|---|---|---|
| Brief type ↔ assessment type | 30 | Lookup table, for example `financial_model` fits `report` or `consultancy` |
| Skills ↔ learning outcomes and skills students bring | 25 | Tag overlap |
| Timing | 20 | Brief window overlaps the module dates |
| Hours | 15 | Brief hours ≤ module student hours |
| Level | 10 | Brief complexity flag fits the level (for example no PG-only brief for UG1) |

Rules: suggestions below 50 aren't shown. Cross-university suggestions appear only when the module allows them. Each suggestion lists its top three reasons ("Timing fits Semester 2", "Assessment: consultancy report").

---

## 9. Privacy and security

- **RLS everywhere.** Tests prove that:
  - a member can't read a hidden profile;
  - nobody can read contact emails before an intro or application is accepted;
  - a student can't see briefs for modules they're not confirmed on;
  - a university admin can't see another university's data;
  - a `funder_partner` can't read profiles, ventures, briefs or placements;
  - nobody but admins can read the audit log or outbox.
- **Data minimisation:** no date of birth, home address or special category data.
- **Retention:** profiles inactive for 12 months get two warning emails (mocked), then deletion. Account deletion is a hard delete within 30 days. Members can export their data as JSON.
- **Documents:** `docs/network/data-map.md` (each data type, lawful basis, retention) and a DPIA outline in `docs/network/dpia-outline.md`.
- **Secrets:** none in the repo; `.env.example` documents variables.

## 10. Compliance guards

- **FCA:** a test scans content templates and seed data for banned phrases ("invest in", "funding round open", "equity available", "investment opportunity"). The build fails if any appear in venture-facing content. Readiness records aren't shown on this site in Stage 1.
- **Placements:** agreement template, minimum wage notice and IP default text are placeholders marked `TODO-LEGAL`.
- **Stories:** publish blocked without sign-off and, where relevant, an IP check.

## 11. Email (mocked)

`EmailSender` interface with `MockEmailSender` (writes to `outbox`). Templates: magic link (handled by Supabase locally via Inbucket), intro accepted, application accepted, placement approved, agreement to accept, check-in due, placement flagged, event reminder, inactivity warning. `HANDOFF.md` explains how to switch to a real provider.

## 12. Accessibility and design

- WCAG 2.2 AA. axe checks in the Playwright suite on every public page and the key member pages.
- Calm, readable design in the network's own brand. No university logos (text names only; logo slots behind `SHOW_PARTNER_LOGOS=false`).
- Mobile first. A QR-friendly `/join` page for events.

## 13. Metrics (admin and university admin)

Founders joined (by university), profiles visible, intro requests, accepted introductions, trial sprints started and continued, roles posted and filled, briefs posted and placed, students placed (by university and module), credits supported, placement completion rate, average founder feedback, cross-university placements, expert hours given and received (by university), event attendance. CSV export. Cells under 5 are suppressed.

## 14. Seed data (all fictional)

3 universities, 30 members, 8 ventures (2 staff ventures), 8 roles, 6 experts, 8 modules (marked `is_example`), 10 briefs, 12 placements across all stages, 4 events, 3 stories. Names come from an obviously fictional generator. Example module titles follow the brief but are labelled "example".

## 15. Acceptance criteria (Stage 1 done)

- [ ] All routes in section 6 render, pass axe checks and work on mobile.
- [ ] E2E: sign up → profile → browse → intro request → accept → contacts revealed.
- [ ] E2E: role posted → moderation → application → accept.
- [ ] E2E: module registered → brief posted → suggestion → academic approves → agreement accepted by all three → check-ins → completion → credential exported.
- [ ] E2E: story blocked without sign-off; published after sign-off.
- [ ] RLS tests in section 9 pass.
- [ ] FCA phrase guard runs in CI.
- [ ] Metrics page shows seeded numbers with suppression.
- [ ] `README.md`, `HANDOFF.md`, `.env.example`, `data-map.md`, `dpia-outline.md` written.
- [ ] No real emails, keys or deployments.

## 16. Open questions for review

| # | Question | My default if you don't answer |
|---|---|---|
| Q1 | Network name for launch? | "Tayside Founder Network" in config |
| Q2 | Stack: Next.js + Supabase + Tailwind OK? | Yes |
| Q3 | Exact student email domains for Dundee, Abertay and St Andrews? | Placeholders in config, flagged in `HANDOFF.md` |
| Q4 | Should graduates be eligible, and for how long after graduating? | Yes, up to 3 years, admin-approved |
| Q5 | Who are the first university admins and network admins? | Seeded fictional admins; real ones set at handoff |
| Q6 | Credential names: keep the six from the CfE Student Track? | Yes |
| Q7 | Can non-member universities' students join? | No in Stage 1 |
| Q8 | Hosting preference (Netlify or Vercel)? | Netlify (already connected to your account) |
