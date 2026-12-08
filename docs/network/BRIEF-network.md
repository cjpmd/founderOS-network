# Brief: Founder Network website + founderOS network features

## Context

We are building two related things:

1. **The Founder Network website** (working name: "Tayside Founder Network"; treat the name as a config value, it will change). It is an inter-university network: University of Dundee first, then Abertay and St Andrews. It does six things:
   - **Skills exchange**: experts from member universities and partner firms offer time to founders at any member university.
   - **Funder connection**: funders (angels, VCs, two partner funds) meet founders through events and introductions.
   - **Talent & co-founders**: cross-campus co-founder matching, plus a roles board where students join ventures as interns and early hires.
   - **Credit-bearing projects & placements**: universities match students who need academic credit (assessed live projects, consultancy modules, internships, dissertations) to real briefs from network ventures. Students earn credit, founders get practical help, universities get evidence of applied learning.
   - **Hands-on support**: routing founders to the University of Dundee Centre for Entrepreneurship (CfE) and partner services.
   - **Founder stories**: behind-the-scenes video content about network founders (long-form episodes and short vertical clips).
2. **founderOS network features**: optional features in the founderOS **app** repo (a different repo, not this one) that let a founder connect their founderOS account to the network.

### The rule that shapes everything

**The network must work without founderOS.** The website is a **separate app, in a separate repo, with its own Supabase project, branding and domain**. It must not depend on founderOS to function. founderOS integration is an optional, founder-controlled extra that is **off by default** behind feature flags. This separation is a governance requirement (the founderOS owner also helps design the CfE, so there is a conflict of interest to manage), not a style choice. Never place founderOS branding, upsells or sign-up prompts on the network website beyond one neutral line in a "Tools founders use" list, alongside other tools.

### Stages (build in this order)

- **Stage 1 (build now, must be launchable in weeks):** the network website with co-founder recruitment, credit-bearing projects & placements, expert register, events, stories, and interest forms for founders, experts, universities and funders. No founderOS dependency.
- **Stage 2 (build now, flag off):** founderOS network features: shareable readiness record, matching profile, network connect. Built against mocks.
- **Stage 3 (scaffold only, flag off):** funder view and university dashboards. Mocks only.

## Which repo is which

- **This repo (`cjpmd/founderOS`) is the Founder Network website.** Build Part A here. Despite the repo name, the website must carry the network's own name and branding, not founderOS's.
- **The founderOS app lives in a different repo.** Part B is built there, in a later session, from this same brief.

## Before you write code

1. Read `CLAUDE.md`, `DECISIONS.md` and `AUTONOMOUS-RUN.md` in this repo. The hard limits in `AUTONOMOUS-RUN.md` apply to all of this work: no real money spent, no external API keys created, no production deployments, no real messages or emails sent. Build those parts against mocks and write exact handoff steps.
2. Write two planning documents and **stop for my review**:
   - `docs/network/SPEC-network.md`: the scope below, turned into a spec with data models, routes, permissions and acceptance criteria.
   - `docs/network/PHASES-network.md`: numbered phases with a checklist for each phase.
3. After I approve, build the website in this repo. Use a mainstream, simple stack (propose one in the spec, for example Next.js or Vite + React with Supabase) and log the choice in `DECISIONS.md`. Share no database, auth or environment variables with the founderOS app.
4. Stop for review at these checkpoints only: after the spec, after the website's data model and auth, after the co-founder matching flow works end to end, after the credit-bearing placement flow works end to end, and (in the app repo) after each founderOS feature. Carry on through routine page and styling work without stopping. Log every non-trivial decision in `DECISIONS.md`.

## Part A: Founder Network website (this repo)

### Pages

| Route | Purpose |
|---|---|
| `/` | Proposition in one line, the six services, upcoming events, latest story, calls to action for each audience |
| `/how-it-works` | The six services, the member universities, how a founder moves from first contact to support |
| `/founders` | What founders get, eligibility (students, recent graduates and staff of member universities), how to join |
| `/co-founders` | **Co-founder & talent hub** (see below): explainer, matching nights, browse profiles (members only), roles board |
| `/projects` | **Credit-bearing projects & placements** (see below): how it works for students, founders and academics; browse open briefs (members only) |
| `/academics` | For module leaders and placement coordinators: register a module, review matched briefs, approve placements |
| `/experts` | Why experts take part (CPD recognition, early sight of ventures), the expert register form |
| `/universities` | Membership offer for universities: what they give, what they get, how the network complements Converge, Techscaler and their own enterprise teams |
| `/funders` | How funders take part: events, founder treks, partner status. **No investment opportunities are shown here** (see compliance) |
| `/stories` | Founder stories: episodes, clips, written profiles |
| `/events` | Matching nights, founder treks, Entrepreneurship Week, showcases; registration |
| `/about` | Governance, partner organisations, conflict-of-interest statement, contact |
| `/privacy`, `/accessibility`, `/terms` | Required policy pages, with placeholders marked `TODO-LEGAL` |
| `/admin` | Admin console (role-gated) |

Content lives in the database or in markdown files under `content/`, not hard-coded, so non-developers can edit copy.

### Co-founder & talent hub (the core of Stage 1)

**Identity and eligibility**
- Sign in with an email magic link. Membership needs an email on an allow-listed domain (config: `dundee.ac.uk`, `abertay.ac.uk`, `st-andrews.ac.uk` and their student subdomains). Graduates who no longer have a university address apply with a manual-approval flag.
- 18+ only: a confirmation checkbox at sign-up. Nobody under 18 can create a profile.
- Roles: `member`, `founder` (member with a venture), `expert`, `academic`, `university_admin`, `admin`, `funder_partner` (see funders below). One person can hold several roles.

**Profiles**
- Fields: name, university, course/department or staff role, skills (from a controlled tag list plus free text), what they want (co-founder / join a venture / early hire / internship), sectors of interest, hours per week available, short bio, links (LinkedIn, GitHub, portfolio).
- Do **not** collect special category data (health, ethnicity, religion and so on), date of birth or home address.
- Visibility: members only, never public or indexed. Each profile has a "visible in browse" toggle, off until the member turns it on.
- Optional: "Import from founderOS". This uses Part B's connect flow, is hidden when the integration flag is off, and imports only fields the founder confirms.

**Matching**
- Browse and filter profiles by skill, university, sector and what people are looking for. Ranking: complementary skills first (for example a technical member shown to a business-side founder), and members from other universities boosted, because cross-campus pairing is the point.
- **Mutual opt-in introductions:** A sends an "interested" request with a short note, and B accepts or declines. Only after both agree does the system reveal contact emails and send an introduction email to both (mocked in dev). No open messaging in Stage 1.
- Rate limit: at most 10 outgoing requests a week per member.
- **Matching nights:** event-linked sign-ups. The admin can export attendee profiles for the evening and print a "who's in the room" sheet.
- **Sprint pairing:** after a matching night, pairs or trios can register a "trial sprint" (2–4 weeks) and confirm when it ends whether they're continuing together. Record the outcome.
- After a match is confirmed, link to co-founder agreement and equity-split guidance (content page, marked `TODO-LEGAL` for the Legal Collaborative to supply) with the message "agree splits in writing before you build".

**Roles board**
- Founders post roles: title, venture name, one-paragraph description, type (co-founder / early hire / internship / project), commitment, paid / unpaid / equity (if equity, show a note recommending independent advice), skills needed, closing date.
- Members apply with a short note, and the founder accepts or declines. Contact details are revealed only on acceptance.
- Every post goes through an admin moderation queue before it's visible. Members can report a post or a profile.
- Unpaid internships must show a notice linking to guidance on UK minimum wage rules for internships (content placeholder `TODO-LEGAL`).

### Credit-bearing projects & placements

The aim: a student who needs credit (a live project, a consultancy module, an internship or a dissertation) is matched to a real brief from a network venture, under the rules of **their own** university and module. The academic owns the assessment; the network only handles the matching and the paperwork.

**Who does what**
- **Module leaders / placement coordinators** (new role `academic`, verified by staff email and approved by their university's admin) register **credit opportunities**:
  - university, module code and title, credit value, level (UG year / PG), semester and dates, student hours expected, assessment type (report, consultancy deliverable, design output, reflective log), learning outcomes, skills students bring, number of places, whether cross-university briefs are allowed.
  - Seed examples from the CfE operating model: Business Law (BU22001), Accounting & Finance (UG/PG), Marketing & Strategy (Yr 3–4), MBA consultancy pathway, Business Management in Practice, the 30-hour careers internship module, 8-week PG internships, and DJCAD, Law, Computing, Life Sciences and Science & Engineering projects. Mark them as example data, not confirmed modules.
- **Founders** post **briefs**: problem, deliverable, type (financial model review, market sizing, legal research, brand or UX, software prototype, regulatory pathway, consultancy report, internship), hours of work, timing, confidentiality level, named venture contact, and the IP position they're offering (default below).
- **Students** see opportunities only for modules they're enrolled on (they pick from their university's registered modules; the module leader confirms enrolment), and express interest in briefs or are allocated by the module leader, whichever the module's settings say.

**Matching**
- Suggest brief ↔ module matches on: brief type vs assessment type, skills vs learning outcomes, timing vs semester dates, hours vs module hours, level. Show a short reason for each suggestion.
- Allow cross-university matches (for example Abertay computing students on a Dundee venture's prototype) only when the module allows it.
- **The module leader approves every placement** before anyone is contacted. Briefs that don't fit any module are offered back to the founder with suggestions (for example, rescope to fit an available module, or post as a roles-board role instead).
- Capacity limits per module and per venture (default: a venture can host at most 2 placements a term) so academics and founders aren't overloaded.

**Agreement before work starts**
- Generate a **three-way learning agreement** (student, venture contact, module leader) from a template: deliverable, hours, dates, check-ins, confidentiality, IP, supervision, and what happens if the venture stops responding. All three accept in the app before the placement is "live". Template text is `TODO-LEGAL`.
- **IP default:** the student owns what they create, and the venture gets a free, non-exclusive licence to use the deliverable; any other arrangement must be agreed in writing in the agreement. Staff ventures with university IP need a Research & Innovation Services check before the brief can be published (same flag as stories).
- **Pay and status:** assessed academic work is unpaid and limited to the module's stated hours. Anything beyond that must go through the roles board as a paid role. Show a notice linking to UK guidance on student work placements and minimum wage (`TODO-LEGAL`).
- On-site work needs the university's placement checks (insurance, health and safety). Add a checklist the module leader ticks off; the network doesn't do the checks itself.

**During and after**
- Check-ins at the start, midpoint and end: short forms for the student and the founder, visible to the module leader. Flag a placement to the module leader if a check-in is missed or a founder stops responding.
- **Founder feedback form** at the end. It informs the module leader's assessment but **is not a grade**: the academic marks the work under their own module rules.
- Completion record: the module leader marks complete. The student can then claim a **Student Track micro-credential** (for example Startup Financial Analysis, Market Research in Practice, Legal Research for Business, Design Thinking in Practice, Startup Consulting, Entrepreneurship Placement). Issue as Open Badges 2.0 data exported for the university's badge tool (Credly or Canvas Credentials); don't issue badges directly in Stage 1.
- **Applied-learning register** per university: placements, modules, outcomes, founder feedback scores. Exportable, so the School of Business can use it as AACSB evidence on community engagement and applied learning.

**Admin and metrics**
- University admins (role `university_admin`) see only their own university's modules, placements and students.
- Add to the metrics page: briefs posted, briefs placed, students placed by university and module, credits supported, completion rate, founder feedback average, cross-university placements. Same rule: no cell under 5.
- Tests: a student can't see briefs for modules they're not enrolled on; nobody is contacted before the module leader approves; a placement can't go live until all three accept the agreement; a university admin can't see another university's data.
- Add seeded demo data: 8 modules across 3 universities, 10 briefs, 12 placements at different stages.

### Expert register (skills exchange)
- Form: name, organisation, university or firm, expertise (tags mapped to the CfE pillars: Legal & IP; Finance & Funding; Project Management; HR & Operations; Commercialisation & Design), hours offered per term, format (one-off session / mentor team / workshop), conflict-of-interest declaration (a free-text field plus a required checkbox).
- Admin approval. Approved experts are shown to members only.
- Founders request help through a short form, and the admin matches by hand in Stage 1. Record each match and its outcome.
- Hour ledger per expert and per university (hours given and received), to support the reciprocal model between universities. Reporting only; no payments.

### Funders (compliance-critical)
- `/funders` explains how to take part and has a partner interest form.
- **Never publish venture investment opportunities, financial details or "invest now" calls to action** anywhere on the site, public or members-only. The site arranges introductions at events only. Add a guard: a lint or test that fails if words like "invest in", "funding round open" or "equity available" appear in venture-facing content templates. Record in `DECISIONS.md` that FCA financial promotion advice is needed before any change here.
- The `funder_partner` role in Stage 1 can register for events only. It has no access to founder profiles.

### Stories (content arm)
- Story records: title, founder(s), venture, type (episode / clip / written), YouTube URL (embed with `youtube-nocookie.com`), transcript, tags, publish date.
- Workflow fields that must be true before publishing: `founder_signoff` (the founder approved the final cut), and `ip_check_cleared` for any staff venture (the university's Research & Innovation Services has confirmed nothing patentable is disclosed). Publishing is blocked unless both are set where they apply. The admin UI shows who set each flag and when.
- Episode page: embed, summary, related clips, "Join the network" call to action. No founderOS promotion.

### Events
- Event records: type (matching night / founder trek / showcase / workshop), date, venue, capacity, audiences allowed.
- Registration with a waitlist, an `.ics` download, and reminder emails (mocked).
- Admin attendee export (CSV).

### Admin console
- Moderation queues (roles, profiles flagged, expert applications, graduate approvals).
- Matching log, expert match log, events, stories workflow.
- **Metrics page** (the network reports these termly to the CfE Steering Group): founders joined (by university), profiles visible, intro requests, accepted introductions, trial sprints started and continued, roles posted, filled, expert hours given and received (by university), event attendance. CSV export. Aggregates only, with no cell shown for fewer than 5 people.
- Audit log of admin actions.

### Data protection and accessibility
- UK GDPR: a privacy notice (`TODO-LEGAL`), a lawful basis recorded for each data type in `docs/network/data-map.md`, account deletion (hard delete within 30 days), data export for the member, and automatic deletion of profiles inactive for 12 months after two warning emails (mocked). Note in the docs that a DPIA is needed before launch, and draft a DPIA outline.
- Row-level security on every table. Write tests proving a member can't read another member's hidden profile, contact details before mutual acceptance, or any admin table.
- WCAG 2.2 AA: semantic HTML, keyboard navigation, focus states, colour contrast, alt text, captions required on every video story. Run automated accessibility checks in CI.
- No tracking cookies. Privacy-friendly analytics only (configurable; off by default).

### Design
- The network's own brand: a calm, credible and readable design, not founderOS's mission-control style. No university logos until permission is confirmed: use text names, with logo slots behind a config flag.
- Mobile first. Most students will come from a phone, often via a QR code at an event.

### Done means
- Seeded demo data covering 3 universities, 30 members, 8 roles, 6 experts, 4 events and 3 stories.
- An end-to-end test for: sign up → profile → browse → intro request → mutual accept → contacts revealed.
- An end-to-end test for: module registered → brief posted → match suggested → module leader approves → three-way agreement accepted → check-ins → completion → credential claim exported.
- Tests for: posting a role → moderation → application → accept, and for a story being blocked without sign-off.
- `README.md` with local setup, and a `HANDOFF.md` listing every manual step I must do (create the Supabase project, set up the email provider and domain, DNS, legal pages, DPIA, logo permissions).

## Part B: founderOS network features (founderOS app repo, flag-gated; not built here)

Do not build Part B in this repo. It's here so the website's side of the integration (Network Connect API, profile import, brief import) is designed to match. On the website, every founderOS integration is hidden unless `FOUNDEROS_INTEGRATION_ENABLED=true`.

All behind `features.network.*` flags, **off by default**. founderOS must behave exactly as before when the flags are off. Build against mocks according to `AUTONOMOUS-RUN.md`.

1. **Readiness record** (`network.readiness`)
   - A founder-curated record of evidence: customer conversations logged, customers and revenue (read-only from the founder's own Stripe, as an aggregate band, never raw figures by default), incorporation status (Companies House API, mocked), compliance checklist status, team.
   - Every item shows where it came from (which agent or integration produced it, and when) and needs the founder to approve it before it can be shared.
   - Shareable link: expiring (default 30 days), revocable, view-logged. The page carries a fixed notice: "This record is information only. It is not an offer or invitation to invest."
2. **Matching profile** (`network.profile`)
   - Suggests skills and experience from the founder's founderOS activity. The founder confirms or edits each one, and nothing inferred is stored as confirmed without that.
   - Exports the confirmed profile to the network site only through Network Connect.
3. **Network Connect** (`network.connect`)
   - OAuth-style consent screen: the founder picks exactly which fields go to the network site. It's a one-way push, and the founder can disconnect at any time, which deletes the pushed data on the network side via a signed webhook (mocked).
   - Document the API contract in `docs/network/connect-api.md` so the network site can implement its side independently.
4. **Brief drafting** (`network.briefs`)
   - Sol suggests a project brief for the network's projects & placements board from the founder's own backlog (for example "we need a market sizing for X"). The draft is written to fit student work: a bounded deliverable, hours, skills needed, no confidential data. The founder edits and approves it, then it's pushed through Network Connect. The network site never depends on this.
5. **Founder stories clips** (`network.clips`)
   - Extend the existing short-video pipeline (Creatomate, captions, a single approval step, no avatars, no generated footage) to take a long-form episode file and suggest 4–6 vertical clips with burned-in captions. The founder approves each clip, then the network admin approves it. Charge through the existing credits model. Mocked renders in dev.
6. **Stage 3 scaffolds (flag off, mocks only, no real data paths):**
   - `network.funderView`: invite-only, per-venture consent, read-only view of shared readiness records, full audit log.
   - `network.uniDashboard`: aggregate cohort metrics for a university (no individual data; cells under 5 suppressed), including 18-month survival tracking from Companies House status at 6, 12 and 18 months.

### Done means (Part B)
- All flags off by default; with every flag off, the existing test suite passes unchanged.
- Tests for consent (nothing shared without explicit approval), revocation, link expiry, and the "not an offer to invest" notice being present.
- An updated `SPEC.md` and `PHASES.md` section that points to the network docs, and new entries in `DECISIONS.md`.

## What I need back at the end
1. A summary of what was built.
2. Everything left to do by hand, in order (from `HANDOFF.md`).
3. Open questions for me, especially on naming, legal pages and anything you had to assume.
