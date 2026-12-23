# DECISIONS.md

Newest first. Format: date · decision · why · alternatives.

## 2026-12-23 · University inventions: patents from the partner universities
At the owner's request: founders can search patents owned by Dundee, Abertay and St Andrews, and go from an invention to a founder role, a co-founder or free IP help. On branch `feat/university-inventions` for review before merging.
- **Pages.** `/inventions` (search by keyword, university, subject and status), `/inventions/[id]` (what it does, who owns it, where it's filed, whether founders can use it) and `/inventions/figures` (by year, subject and university). Plain forms and links, so everything works without JavaScript.
- **One entry per patent family,** not per filing, so the same invention filed in four countries counts once. Jointly owned inventions appear under each university.
- **Two layers of data.** Records are in `src/data/inventions.json`, replaced by `scripts/import-patents.mjs`. What people write or confirm (plain-English summary, whether it's open to founders, the Founder wanted link) is in `src/config/inventions.ts`, so an import can't overwrite it. Alternative considered: database tables, deferred until partner staff need to edit entries themselves.
- **"Open to founders" is never assumed.** Ownership data doesn't show whether an invention can be licensed, so entries say "Not confirmed yet" until the owning university confirms.
- **Source: Google Patents Public Data (CC BY 4.0),** because its licence allows public reuse with credit. Alternative considered: PATSTAT, whose terms restrict publishing the data as such.
- **No inventors' names,** to keep personal data off the page. The query doesn't fetch them.
- **Owner names match whole names only** (`src/config/patent-owners.json`), because "Univ Abertay Dundee" is Abertay, not Dundee. The importer lists names it left out.
- **All 14 records are fictional** and labelled on every page until the import is run.
- **Not in the main menu** (header width, as with /studio). Linked from the footer, home, Co-founders, Founder wanted, The full stack and For universities.

## 2026-12-15 · The full stack as the network's core idea
At the owner's request, built the "full stack" idea into the site: most founders get one slice of support, and co-fndr joins up six layers (talent, expertise, customers, infrastructure, capital, network) for student ventures, alumni ventures and staff spin-outs alike. Inspired by venture firms that give founders access to everything their parent organisation owns, not just money.
- **New page `/full-stack`:** why the full stack, the six layers (each linking to the pages that deliver it), three ways in (student, alumni, staff and research), "Become part of the stack" for organisations (set a challenge, run a pilot, give expertise, sponsor a founder scholarship or fellowship place, provide tools and credits), and a pointer for other universities. Copy lives in `src/config/stack.ts`.
- **Home page:** a full-stack section straight after the numbers strip, with the six layers linking to the page. Footer link under The network. One-paragraph mentions on About, For universities and How it works.
- **No partner names or logos.** Partners are described by capability ("industry, health and public-sector partners") until each agrees in writing to be named (HANDOFF A7). No outside firm is named in the new copy.
- **The source model isn't named publicly.** The comparison with venture firms is for pitches and internal papers, not the public site.
- **Capital stays inside the FCA guard:** grants, competitions and introductions at events; "we never list ventures seeking investment" is repeated on the page.
- **Not in the main menu**, for the same reason as /studio (header width). Alternative considered: replacing "Start here" with "The full stack", rejected because Start here is the founder's front door.

## 2026-12-13 · Legal pages written in full; cookie notice and code of conduct added
At the owner's request, replaced the `TODO-LEGAL` placeholders with full drafts, each marked as to be confirmed before sign-up opens.
- **Privacy notice** follows UK GDPR articles 13 and 14 and matches what the code actually does: the data map, the contact-reveal rules, the 12-month inactivity deletion, self-service export and deletion, and the real service providers (Supabase in London; Netlify, Resend, YouTube and Unsplash with transfers outside the UK). Controller stated as the University of Dundee (data map: "probably"), with the DPO contact dataprotection@dundee.ac.uk from the University's own notices. Lawful bases use public task and consent rather than legitimate interests, because a public authority can't rely on legitimate interests for its core tasks; the data map should follow once the DPO agrees. Proposed retention periods fill the data map's `TODO`s.
- **Accessibility statement** uses the model statement's required wording (EHRC enforcement, EASS) and says "partially compliant" until a manual audit is done, rather than claiming full compliance from automated tests alone.
- **Cookie notice** (new, `/cookies`): only the sign-in cookies and the preview-only `look` cookie, so no banner is needed. Lifetimes checked in code (Supabase SSR default 400 days; `look` 30 days).
- **Code of conduct** (new, `/code-of-conduct`): expectations, unacceptable behaviour (the Equality Act protected characteristics), how to raise a concern and what happens next. The giver code and terms link to it; joining now means agreeing to it.
- **Terms** prohibitions reworded to pass the FCA guard rather than weakening the guard.
- Content-page headings now get anchor ids, so pages can link to a section. Footer gains Cookies, Code of conduct and the University's charity number.
- Fixed two narrow-screen overflows found while checking the 320px claim in the accessibility statement (the Give back cards and course titles on the home page). All 32 public pages now fit 320px.

## 2026-12-13 · Give back on the home page
At the owner's request, made free help and giving back prominent on the home page: a dark band straight after What's on, with three live offers (ones with places left first), "See all offers", and a "Give back" panel for alumni and firms naming supporting organisations. The hero line now mentions free help from alumni and professionals, the Experts tile in the hero became "Free help from professionals" (to /offers), and the numbers strip shows hours of free help given when there are any. Alternative considered: a fourth hero button, rejected to keep the hero to one clear action.

## 2026-12-13 · Give back: pro bono help from alumni, professionals and firms
At the owner's request: professionals (mostly alumni, not only) and their organisations offer free help to founders.
- **Format.** Modelled on the MIT Venture Mentoring Service (screened volunteers, a strict code: no selling, no backing ventures you advise, confidentiality) and university office hours (LBS, Oxford, LSE). Five kinds of offer: office hours, mentoring, private masterclass, pro bono project, clinic. Givers set places per term (terms start 1 Sep, 1 Jan, 1 May); founders ask with a short note; the giver accepts or declines; contact details are revealed on acceptance; the giver marks it done and logs hours; the founder rates it.
- **Built on the skills exchange, not beside it.** Every giver is an expert (same application, approval and conflict declaration). Hours go into `expert_hours`, so the public counter, the university ledger and Enterprise Expert credentials already include them. Alternative considered: a separate "mentor" account type, rejected as a second approval process for the same people.
- **Alumni details** (university, graduation year, job title) sit on the expert record. Names appear publicly only if the giver opts in (`show_on_wall`); otherwise offers show the organisation only.
- **Organisations** pledge hours a year. One expert is the contact; colleagues join through a link; offers can be made "on behalf of" a confirmed organisation. The network team confirms each organisation. A giver can't attach themselves to an organisation by editing their own record (guard trigger).
- **Checking.** A giver's first offer is checked by the network team; later ones go live straight away. The network team can pause any offer. Writes go through database functions; tables have read policies only.
- **Pages.** `/give` (for givers and firms: ways to give, the giver code, supporters wall, questions), `/offers` (the directory, filterable by type and area), `/app/give` (giver dashboard), `/app/offers` (founder's requests and feedback), `/app/offers/[id]` (ask), `/app/give/join/[id]`, `/admin/give`.
- **Wording.** "No investing" became "no backing ventures you advise" to stay inside the FCA guard. The Legal Collaborative text no longer promises firms "early client relationships": any later engagement starts with the founder.
- **Demo data:** three fictional organisations (one pending), six offers (one pending), three requests at different stages. The expert persona at `/demo` is now an alumni giver landing on `/app/give`.

## 2026-12-11 · Making the studio, Founder wanted and playbooks easier to find
- **Home page:** a "What we build" section after "Students: real work, real credit" (four pods, "All 8 pods" and "Request a pod"); "Or found a university venture" beside the Requests for Startups button; "Read the playbooks" in the For universities section; two new entries in "What you can do here".
- **Start here:** "See competitions" and "Ask an expert" are back as second buttons; "See what we build" and "Find a founder for your research" are now third buttons, so nothing was lost. Cards accept an optional third link.
- **Requests, For universities, members' area:** Requests links to Founder wanted; For universities links to the playbooks, Founder wanted and studio pods; the members' dashboard has "Request a pod", the Build menu has "Studio pods", and each venture page has "Start from a pod" beside "Post a brief".
- Still not in the main menu, for the reason below. Alternative considered: a "More" dropdown, rejected as hiding the existing items.

## 2026-12-11 · Studio pods, Founder wanted and playbooks (venture-builder ideas)
Borrowed from venture builders such as Rocket Internet, at the owner's request: shared specialist services, a repeatable process, ventures that start from an idea needing a founder, and closeness to funders. Built as config-driven pages first; database changes come next. On branch `feat/venture-studio` for review before merging.
- **What we build (/studio).** Eight fixed-scope pods in `src/config/pods.ts` (customer discovery, market sizing, financial model, brand and landing page, MVP build, user testing, grant application, launch content), each with deliverables, length, team, a named supervisor role, the courses it counts towards and the brief type it starts from. "Request this pod" opens the brief form with the type, deliverables, skills and courses filled in (`/app/briefs/new?pod=<id>`). The pod id isn't stored on the brief yet (needs a migration). Free for network ventures; outside startups and spinouts "ask for a quote", with no prices shown until the legal checks in HANDOFF A9g are done. Alternative considered: publishing prices now, rejected because charging clients for student work needs the unpaid-work and IP terms settled first.
- **Not in the main menu.** A tenth item pushed Members onto its own line at 1280px. /studio is linked from the footer, Start here (founder path), the Projects hero and every playbook. Alternative considered: shortening labels, rejected as a bigger change to a header people have already seen.
- **Founder wanted (/founder-wanted).** University ventures that need a founder: role, stage, IP position, what you'd do and get, linked to the "commercial co-founder" Request for Startups. Process: apply, shortlist and confidentiality agreement, a two-to-four-week trial sprint (the existing sprints feature), decide. The three listings are fictional and labelled "Example"; real ones need Research and Innovation Services' approval (HANDOFF A9h). Applications go to the CfE form for now. Equity wording says terms are agreed with independent advice and the CfE doesn't advise either side; it passes the FCA guard.
- **Playbooks (/playbook, /playbook/[id]).** Spark, Foundation, Scale and Founder wanted in `src/config/playbooks.ts`: who it's for, entry criteria, timed steps, pods that fit, what's measured, and how a partner university runs it under its own name. Versioned so partners can see changes. Linked from the footer under For universities.

## 2026-12-10 · Requests for Startups and YC-style co-founder matching
- **Requests for Startups (/requests)**, modelled on Y Combinator's RFS but rooted in Tayside strengths (life sciences, games, offshore energy, food and farming, cyber, design, care). Nine requests for Spring 2027 in `src/config/requests.ts`, each saying why the problem suits Tayside, example ideas and the skills a team would need. They're refreshed each term; ids stay stable so members' choices survive. Requests are an invitation to work on a problem, never an offer of funding (FCA). In the main menu, footer, home page and co-founders page. Alternative considered: a free-text "ideas board", rejected because it would need moderation and tends to fill with vague ideas.
- **Matching preferences.** Profiles now record what a member brings and what they want in a co-founder (six skill areas, up to three each), their stage (no idea yet / exploring / have an idea / building), the minimum hours a week they need from a partner, and the requests they're interested in (migration 20261210120000). Scoring weighs complementary skills most, treats hours as a soft filter (shown as a note rather than hidden), and adds weight for shared requests, compatible stage and goals. The cross-university boost dropped from 12 to 8 so it doesn't outweigh fit. Alternative considered: hard filters, rejected because small networks run out of matches quickly.
- **"Your best matches this week"** on the People page and dashboard: up to four people not already introduced, with the reasons shown. Suggestions are computed when the page loads; no weekly email is sent in the demo (see HANDOFF 15c).
- **One-week check-in.** Seven days after an introduction is accepted, both people are asked "Did you meet?" (Yes / Not yet / Not a fit). "Not yet" asks again a week later. Answers are private to each person and admins; the CfE only sees a meeting rate once there are five or more answers. Alternative considered: asking by email, deferred until email sending is set up.

## 2026-12-10 · Live infrastructure, courses for credit, free tools, spotlight, social, members' area
- **The site reads as running infrastructure, not a plan.** All "Proposed" labels and references to the July relaunch proposal and the operating model papers are gone. The founder programme (Spark, Foundation, Scale, Idea Surgery), expert routes and credentials are described as how things work. The year-one pilot plan and the equity phase of the roadmap were removed rather than reworded. Alternative considered: keeping a smaller "in development" label, rejected at the owner's request.
- **Open to other universities.** A new home page section ("Bring your programme. Keep your name on it.") and a rewritten /universities page explain how a university with its own centre, pillars or programmes plugs in: courses, events, experts and students, under its own name. Dundee stays the lead and the CfE runs it.
- **Copy condensed** by about 40% across the content pages, Start here and What we measure.
- **Courses for credit** (`src/config/courses.ts`) replace the bare module list: credits, level, semester, assessment, what briefs suit each course, how a brief helps, and a link to the course page on dundee.ac.uk. Exam-led courses (Business Law, Venture Capital) say honestly that a brief is practice, not assessed work. The module leader still decides and marks.
- **Briefs link to courses.** The brief form is three steps; step 2 lists every course, suggests the ones that suit the type of work, and shows a live summary of how the brief helps students earn credit. Briefs store `course_codes` and an optional `credit_note` (migration 20261210100000). Public brief pages show the linked courses, or suggest suitable ones for older briefs. Founders can now choose "Everyone" visibility in the form (it was only possible in seed data before). The action falls back to inserting without the new columns if the database hasn't been migrated.
- **Free tools** (`src/config/perks.ts`): 15 student and startup programmes (GitHub Student Developer Pack, Heroku, Azure for Students, JetBrains, Figma, Notion, Miro, Autodesk, Microsoft for Startups, Google for Startups Cloud, AWS Activate, Cloudflare, HubSpot, Atlassian, MongoDB), shown in a rotating carousel on the home and Resources pages and as cards. Logos come from simple-icons (CC0), self-hosted, with a brand-colour monogram where a logo isn't available; the page notes logos are trademarks used to identify each programme. The carousel pauses on hover or focus, has a pause button and doesn't auto-rotate for people who prefer reduced motion (WCAG 2.2.2).
- **Spotlight on What's on** (`src/config/spotlight.ts`): the School of Business Business Seminar Series, January to March 2027, with alumni marked and reading week shown. Times and rooms aren't published yet, so the series isn't booked through the events system. Past sessions drop off automatically.
- **Social media.** Share bars (LinkedIn first, X, Facebook, WhatsApp, email, copy link) on events, briefs, roles and stories, with pre-written posts and hashtags and a reminder to tag the University of Dundee. Admins get a "Post kit" on each event to send to the University's social team. The footer links to the University of Dundee, Abertay and St Andrews official pages; co-fndr's own channels appear once their URLs are set (HANDOFF 15a). No accounts were created.
- **Members' area redesign.** A grouped sidebar (Find, Build, Get help, Contribute, You) replaces the long row of links, with a phone menu. The dashboard leads with what needs attention (introductions, applications, placements, approvals), then quick actions, a profile checklist, upcoming events and free tools for the member.

## 2026-12-08 · Renamed to co-fndr
- **The site is now co-fndr** (subtitle still "Tayside Founder Network"), at the owner's request. The name is set in `src/config/site.ts`.
- **The Netlify project is renamed to co-fndr,** so the demo now lives at https://co-fndr.netlify.app. The old tayside-founder-network-preview address stops working (Netlify doesn't redirect old project names). `NEXT_PUBLIC_SITE_URL` was updated to match.

## 2026-12-08 · Competitions page, and paid marketing roles in the demo
- **New /competitions page** (in the main menu and footer). Strapline: "Competitions worth entering. Pitch your idea for prizes, mentoring and a stage. We only list competitions we've checked." Listings live in `src/config/competitions.ts`, with the six checks the CfE applies before listing anything (free to enter, you keep your idea, a named organiser, clear data handling, prizes and rules stated up front, nothing that pressures students to sign up for more).
- **YouthX 2027 is shown only as an example,** with a clear "Example listing: not a recommendation" banner, because the owner is cautious about what's promoted. Its card includes the facts from the organiser's page and what to know first (data processed in India and shared with jury and partners, retention periods, prizes not stated, inconsistent team sizes). Remove `example: true` only after the CfE has checked it.
- **Five paid marketing, branding and social media roles** were added to the demo data (fictional ventures) and to the live demo database. Roles can now carry their own hours.

## 2026-12-08 · One page header everywhere, and "University of Dundee and partners"
- **Every public page except the home page opens with the same coloured band** as the co-founders page: big headline, intro, buttons and a photo where there is one (`PageHero` in `src/components/page-hero.tsx`). Colours rotate (dark green, green, blue, black) so neighbouring pages look different. Event, role and brief pages use a smaller headline for long titles. The members' area and admin pages keep their plain headers, because they're working tools, not pages to promote.
- **Positioning: the University of Dundee leads, Abertay and St Andrews are partners.** Copy that gave the three universities equal billing now says "the University of Dundee and our partners". Eligibility wording still names all three, because their students and staff can all join.
- **"We build it. We run it."** appears on the home page, in the footer, and on the About and How it works pages, stating that the University of Dundee builds and runs fndr through the CfE. It's set in `site.promise`.

## 2026-12-08 · One public contact address: the CfE's inbox
- **entrepreneurship@dundee.ac.uk is the site's contact address everywhere** (footer, Start here, Resources, Experts, About, Programmes, Accessibility). It's the address the University publishes for the Centre for Entrepreneurship. It replaces the placeholder `hello@network.example` that the footer was showing. Main buttons still open the CfE's Microsoft Form; the address sits beside them for people who prefer email.
- It's set once (`CFE_EMAIL` in `src/config/site.ts`) and a browser test checks every contact link uses it. Automated emails never use it (see HANDOFF).

## 2026-12-08 · Renamed to fndr, and the Grove look
- **The site is now called fndr, with "Tayside Founder Network" as its subtitle,** at the owner's request. Both live in `src/config/site.ts` (`name`, `subtitle`), so the name can change again in one place. The wordmark is set in type for now; a proper logo can replace it later.
- **New default look, Grove,** modelled on the owner's reference (Sequoia Capital's website): warm paper background, a quiet serif for headlines (Newsreader), monospaced capitals for navigation and labels (IBM Plex Mono), hairline rules, square corners and flat blocks of green, amber, blue and black. Fonts are open-licence and self-hosted. Estuary, Valley and Launch stay available in the demo switcher.
- **The home page opens like the reference:** one centred statement, then six large tiles (next event, roles, projects for credit, experts, Resource Map, stories) before the detailed sections. Alternative considered: restyling the old two-column hero, which kept too much on the first screen.
- **Small screens get a Menu button** (a disclosure that works without JavaScript) instead of a wrapped list of links.
- Light text colours hard-coded for the old dark blue were replaced with translucent white, so text on the new greens keeps WCAG AA contrast.

## 2026-12-08 · Experts showcase, CfE contact form and resource links
- **Named experts are now shown, at the owner's request** (this replaces the earlier "named mentors aren't published" entry). Only people whose role is on a university's own public page are listed, with a short summary in our words and a link to the source. No photos: we don't copy people's photos from university websites without their permission, so each card shows initials until the person sends one. Consent checks are in HANDOFF 9c. Alternative considered: hotlinking university profile photos, rejected for consent and copyright reasons.
- **Abertay and St Andrews don't list Entrepreneurs in Residence publicly,** so the showcase shows their enterprise teams instead (Bell Street Ventures and St Andrews Innovation's Director of Enterprise).
- **"Contact the CfE" uses the CfE's Microsoft Form** instead of a mailto link, so enquiries arrive in a structured form the CfE already owns.
- **Every Resource Map entry links to the programme's own site,** checked December 2026. Innovate UK Smart Grants have been paused since January 2025, so the entry now points to Innovate UK's open competitions. Scottish EDGE runs twice a year, not quarterly, and Regional EDGE covers Tayside. Combined rows (SeedLegals/Vestd, Archangels/Par Equity) are split so each has its own link.
- **The Start here photo** is now a team working together (Annie Spratt, Unsplash) rather than sticky notes.

## 2026-12-08 · Aligning with the CfE relaunch proposal, recruitment pages and looks
- **The agreed plan is the CfE relaunch proposal (27 July 2026).** Ways in, the pathway (learn, compete, accelerate, commercialise, spin out), governance (Steering Group and CfE Lead), the eight Enterprise Development Programme modules, competitions, masterclasses (early evening), signposting and business engagement now follow it. Ideas from the operating model papers (UoD-ENT-2026-001/002) that it doesn't include are kept but marked **Proposed** wherever they appear: Spark, Idea Surgery, the 18-month cohort, the 70% target, the Legal Collaborative, give-back, the credential tracks, hub and spokes, ECiRs, the Associate Director role, three horizons and the Y Combinator roadmap. Pillars 3 and 4 are described as still under consultation, as in the proposal.
- **Named mentors aren't published.** The proposal names Professors in Practice, Entrepreneurs in Residence and advisory board members. They need to agree before they appear on a public site (see HANDOFF).
- **Public jobs and briefs boards.** Founders choose per role whether it also appears publicly (ticked by default, and still checked by the network team). Briefs appear publicly only if the founder marked them "open". Modules show catalogue details only. All of this is read through database functions that return safe columns, and the tables themselves stay closed to the public. Alternative considered: keeping the boards members-only, which would hide the recruitment that makes the network attractive.
- **Three looks** (Estuary, Valley, Launch) can be switched on demo and preview sites from the banner, so the owner can choose by trying them. `SITE_LOOK` sets the default. On a real site there's no switcher.

## 2026-12-08 · CfE content, event promotion and the redesign
- **The site now carries the CfE operating model (UoD-ENT-2026-001), the distributed model paper (UoD-ENT-2026-002) and the 27 July relaunch proposal in full,** at the owner's instruction, even though the source papers are marked "In confidence". This covers the founder journey, three entry points, five pillars, expert sources, the Legal Collaborative, give-back, the hub and spokes with ECiRs, module mapping, the three credential tracks, the Resource Map, the 70% target, the three horizons and the five-phase roadmap.
- **The CfE programme (Spark, Idea Surgery, the cohort) is presented as the CfE's offer, run by the CfE.** The network explains it and points people to the CfE's inbox. Applications and cohort tracking aren't built here. Alternative considered: running the cohort inside the network, which would blur the separation agreed earlier.
- **Event promotion, borrowing from Harvard Innovation Labs and YC:**
  - named series and a featured event;
  - a "What's on" strip on the home page and date-first event lists grouped by month;
  - filters by type and audience, and places left;
  - booking deadlines, enforced in the database;
  - Google, Outlook and .ics links, and a subscribe-to-everything feed (`/events/feed.ics`);
  - a share image for each event, and past events with recordings for members.
  New event types: open sessions, Idea Surgeries, masterclasses, business breakfasts, Demo Day, competitions (entered on the organiser's site, never booked here) and Innovation Forums.
- **Design: an estuary palette** (Tay blue-green, with jute gold kept only for dates and the featured event) and one typeface, Archivo: expanded width for headlines, normal for text. A blend of YC's structure (one promise, proof, founders first) with an event-led home page. Alternatives considered: YC-style minimal, and a colourful university-lab look.
- **Photos are free Unsplash images, linked from Unsplash and credited where they appear.** If a photo can't load, a plain grey block shows instead. Replace them with the network's own photos when there are some (see HANDOFF).
- **Public figures** (`public_counters`) show network-wide totals to anyone, with numbers from 1 to 4 hidden as everywhere else.

## 2026-12-08 · Demo site with a database
- **At the owner's request, a separate Supabase project holds the fictional seed data** ("tayside-founder-network-demo", London region). The Netlify preview site runs in `DEMO_MODE`. It is not the launch database: the real one starts empty, as in HANDOFF section B.
- **Demo sign-in uses one shared password** (`DEMO_PASSWORD`, a Netlify secret, never in the repo) for every seeded person. Visitors pick a persona at `/demo`. Sign-up and account deletion are off. No emails are sent (no email provider, no scheduled jobs).
- **The schema and seed were loaded by having the database fetch the files from this public repo at a fixed commit**, with checksums matched against the local files, instead of pasting them in.
- **Anyone with the link can act as the network team on demo data**, for example by publishing a story. Acceptable for fictional data. To reset it, empty the database and reload the seed (see HANDOFF).

## 2026-12-08 · Website preview for a show-and-tell
- **A preview site goes on Netlify without a database, at the owner's request.** This is an exception to the "no deployments" rule in AUTONOMOUS-RUN.md, for this preview only. It creates no keys and sends no emails. The real launch still follows HANDOFF.md.
- **`PREVIEW_MODE=true` (only while Supabase isn't configured):**
  - shows a banner on every page;
  - shows fictional events and stories from `src/lib/preview-data.ts`;
  - tells visitors that sign-up and the funder form aren't open yet (the eligibility checks still run, so they can be demonstrated);
  - shows a summary page in place of the members area.
  Alternative considered: a demo Supabase project with one-click demo sign-in. Deferred until the owner wants to show the signed-in journeys.

## 2026-12-08 · Phase 8 build choices (hardening and handoff)
- **Email delivery runs from the outbox.** The database queues every email. A scheduled call to `/api/cron/outbox` claims a batch, sends it through an `EmailSender` and records the result. Failures are retried up to five times. Claims expire after 10 minutes, so a crash loses nothing, and two runs never send the same email. Resend is built in, with an idempotency key per email. The mock is the default, so nothing is sent until someone sets `EMAIL_PROVIDER`. Alternative considered: a Supabase Edge Function, which can't be tested in this build environment.
- **The email job uses the Supabase secret key, on the server only** (`src/lib/supabase/service.ts`, imported only by the cron route). Only that role can claim or mark emails. The route answers 404 without the right `CRON_SECRET`, compared in constant time.
- **The content security policy allows inline scripts** because Next.js needs them without per-request nonces, and nonces would make every page dynamic. The site renders no user-written HTML except markdown from the repo's own `content/` folder. Story bodies are written by admins. Everything else is locked down: same-origin only, YouTube no-cookie frames, no framing of this site.
- **The performance check is a script, not a CI gate.** Timings vary too much between machines to fail a build on. Results are in `docs/network/performance.md`.
- **Signed-in journeys are proven at database level, not in the browser.** There's no Docker here to run Supabase. The spec's end-to-end journeys run against the real migrations as each user, and browser versions are a handoff item once a staging Supabase exists.

## 2026-12-08 · Phase 7 build choices (admin, figures, privacy tools)
- **Small numbers are hidden in the database**, not on the page: any count or total from 1 to 4 comes back as "fewer than 5", and rates and averages need at least 5 behind them. So the CSV and any future screen can't leak them. University contacts can ask only for their own university's figures. Zero is shown.
- **Account deletion happens straight away**, after typing "delete my account". The spec allows up to 30 days. Immediate deletion is simpler to explain and to prove. Alternative considered: a 14-day grace period with cancel, which adds a state to every query.
- **What deletion does:**
  - Records other people rely on are kept without the link to the person: briefs, check-ins, feedback, role posts, decisions. The foreign keys were changed to "set null" so deletion can never be blocked.
  - Shared ventures pass to the longest-standing teammate; solo ventures are deleted.
  - The person's own placements are deleted with them. The university keeps the official record of credit and marks.
  - Alternative considered: anonymising placements to keep completion figures. Revisit with the universities (see data-map `TODO-LEGAL`).
- **The last network admin can't delete their account or lose the role**, so the network can't be left without an admin.
- **Inactivity:** a first warning at 12 months, a second two weeks later, deletion two weeks after that. Any visit to the members area resets it. The update is written at most once a day. Admins are excluded.
- **Suspension** hides the profile and removes member access. Reinstating restores membership for students, staff and graduates, and "account only" for partners.
- **Data export** is one JSON file built by a database function, so it covers every table in one place.
- **The audit log page filters by action prefix and pages by ID.** Details are shown as stored. No personal data is written to the log's details, only IDs.

## 2026-12-08 · Phase 6 build choices (experts, events, stories, funders, support)
- **People from outside the universities can create an account** ("An expert or funder from outside the universities" on the join page). They aren't members: they can't see profiles, ventures or the roles board. Experts apply through `/app/expert`; funders register interest on `/funders` and the network team grants the funder partner role. Alternative considered: invite-only accounts for partners, which needs real email sending first.
- **Experts are matched by hand.** The network team assigns each founder request to an approved expert, with experts who list that area shown first. Once assigned, the expert and the venture team can see each other's email and the expert can see the venture. No automatic matching yet: the pool will be small.
- **Hours are logged by the expert when they mark a request done**, against their university (or none for partner firms) and the venture's university. The ledger shows hours given and received per member university.
- **Event registration depends on who the event is for:** members' events need membership, funders' events need the approved funder partner role (funders' only access to the site), public events are open to anyone. Hidden events can't be registered for. This was missing from Phase 3's policy and is fixed in the Phase 6 migration.
- **When someone cancels, the first person on the waiting list gets the place automatically** and an email (mocked). Reminders go the day before through a scheduled job.
- **Story publishing rules are enforced in the database:** a story about a venture needs the founder's sign-off, a staff venture needs its IP check, and videos need captions confirmed. Changing a signed-off story clears the sign-off; a published story must be unpublished first. Only the founder can sign off, through `sign_off_story`; the network team can't set it for them.
- **Event times are entered and shown in UK time** (Europe/London), whatever the server's time zone.
- **The funder interest form uses a hidden honeypot field and a consent tick**, and stores only name, organisation, email, type and message. No rate limiting yet; see HANDOFF.
- **Support requests are routed by the network team** to the Centre for Entrepreneurship, the Legal Collaborative, Business Gateway or someone else. The member gets an email saying who will be in touch.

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
