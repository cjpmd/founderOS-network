# DECISIONS.md

Newest first. Format: date · decision · why · alternatives.

## 2026-12-08 · Phase 5 build choices (placements)
- **All placement rules live in database functions** (`supabase/migrations/20261208120000_placements.sql`), so they hold however the site is used: module-leader approval, capacity limits, three-way agreement, check-ins, completion and credentials.
- **Ventures don't see a student's application until the module leader approves it.** The spec says nobody is contacted before approval; hiding the proposed placement from the venture enforces that.
- **The matcher runs in the database** with the spec's weights (assessment 30, skills 25, timing 20, hours 15, level 10; shown at 50+), and keeps the top three reasons.
- **A check-in saying "not on track" flags the placement and emails the module leader at once**; a scheduled job flags overdue check-ins.
- **Active-placement limit is "two at a time" per venture** rather than "two per term": terms differ between universities, and at-a-time is simpler to explain. Easy to change in `check_placement_allowed`.
- **The network team records a staff venture's IP check** after the university's research and innovation team confirms it. The research team doesn't need an account.
- **Credentials export as Open Badges 2.0 JSON** for the university's own badge tool to import and issue; the network isn't the official issuer.
- **University summaries hide counts from 1 to 4.** The full register (with names) is visible only to that university's contacts and the network team.
- **The CSV export neutralises spreadsheet formulas** in cells.

## 2026-12-08 · Phase 3–4 build choices
- **Public copy lives in `content/pages/*.md`** (markdown with a title and intro), so the network team can edit it without touching code.
- **Events and stories are read with an anonymous client**, so row-level security only returns what anyone may see.
- **Role requests moved to `/app/request-role`**, freeing `/app/roles` for the roles board as the spec planned.
- **Ranking is rules-based** (`src/lib/matching.ts`): complementary skills, other university, compatible goals, shared sectors. Every point has a reason shown to the member. No AI.
- **Trial sprints can only include people you're connected to** (accepted introduction, or both registered for the same event). After creation only the outcome can change.
- **Cancelling an event place deletes the registration**, so members can register again.
- **The attendee sheet lists only visible profiles**; hidden attendees are counted, not named.
- **Migrations were edited in place** to fix two bugs the flow tests found (a plpgsql field reference in the moderation guard, and a security-definer trigger that skipped its own check). Safe because nothing has been deployed. After the first deploy, fixes go in new migrations only.
- **Browser tests of signed-in screens aren't possible in this build environment** (no Docker for Supabase). Each flow is tested at database level as the real users instead; signed-in browser tests are a handoff item.

## 2026-12-08 · Phase 1–2 build choices
- **Stack confirmed:** Next.js 16 (App Router), TypeScript, Tailwind 4, Supabase. Approved by the owner with the spec.
- **Cache Components turned off** in `next.config.ts`. Almost every members page reads the session, and classic dynamic rendering keeps that simple. Revisit for public pages later if speed needs it.
- **No Google fonts:** the system font stack avoids a build-time download and third-party requests.
- **Privacy rules tested against plain Postgres** with a small Supabase shim (`tests/db/supabase-shim.sql`), so tests run in CI without Docker. Followed: simplest reversible option.
- **RLS enabled but not forced**, so SECURITY DEFINER functions can do checked, privileged work (accepting introductions, approvals).
- **Emails stay out of readable tables.** Contact details come only from `get_contact_email()`, after an accepted introduction, an accepted application or an approved placement.
- **Placeholder `.example` email domains** for universities until the real staff and student domains are confirmed (open question Q3).
- **`founder` is not a stored role**: it's derived from being a venture member, so there's nothing to approve or fall out of date.
- **No separate `matching_events` table** (in the spec's data model): event registrations already record who's at a matching night.
- **App emails are queued in the `outbox` table by database functions.** A sender job is a handoff item; the spec's app-level `EmailSender` wrapper will come with it.
- **Network name kept in config** (`src/config/site.ts`): the owner plans to rename it.

## 2026-12-08 · This repo is the website; the founderOS app is elsewhere
- **Why:** set by the owner. `cjpmd/founderOS` holds the Founder Network website (Part A of the brief). Part B (founderOS network features) is built in the founderOS app repo.
- **Note:** the repo name doesn't set the site's branding. The site uses the network's own name, and founderOS integration stays hidden behind `FOUNDEROS_INTEGRATION_ENABLED`.
- **Option for later:** renaming the repo (for example to `founder-network-site`) would remove the confusion; GitHub redirects the old URL.

## 2026-12-08 · Credit-bearing projects & placements added to the network website
- **Why:** universities need a way to match students seeking academic credit (live projects, consultancy modules, internships) to venture briefs; builds on the CfE "students as consultants" and micro-credential work.
- **Rules:** module leader approves every placement and owns assessment; three-way learning agreement before work starts; student owns IP by default with a free licence to the venture; assessed work unpaid and capped at module hours.

## 2026-12-08 · Founder Network website is a separate app
- **Why:** the network must work without founderOS, and keeping them separate manages a conflict of interest (the founderOS owner also helps design the CfE). It also lets founderOS be sold beyond the network.
- **How:** separate repo, database, auth and branding. founderOS integration is optional, founder-controlled and flag-gated (`features.network.*`, off by default).
- **Alternatives:** one combined app (rejected: weakens governance case with the Steering Group and partner universities).

## 2026-12-08 · No investment promotion anywhere
- **Why:** FCA financial promotion rules. The network arranges introductions at events only. Shared readiness records carry a fixed "not an offer or invitation to invest" notice.
- **Revisit:** only after FCA advice.

## 2026-11-24 · Product renamed from Gumption to founderOS
