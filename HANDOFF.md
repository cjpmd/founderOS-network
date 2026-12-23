# HANDOFF: launch checklist

Everything that has to be done by people before the site goes live. Claude didn't do any of it: building this repo involved no real keys, no emails and no deployments. Work through it in order: each section depends on the ones before.

## A. Decisions and permissions (start now; these take longest)

1. **Network name.** Change `name` and `shortName` in `src/config/site.ts`. That's the only place it lives. Also check `content/pages/*.md` for the name in body text: `grep -ri "tayside founder" content`.
2. **Email domains** for each university (staff and student), confirmed by each university's IT team. Update:
   - `src/config/universities.ts`;
   - the `universities` rows in the hosted database;
   - `scripts/generate-seed.mjs`, if you want the demo data to match.
   The repo uses `.example` placeholders, so nothing real can be emailed during development.
3. **Data protection.** Complete `docs/network/dpia-outline.md` with the data protection officer. Settle the `TODO-LEGAL` items in `docs/network/data-map.md`:
   - the controller arrangement between the universities;
   - how long to keep placements, guest registrations, funder interest, sent emails and the audit log.
4. **Legal pages.** Full drafts are written (13 December 2026): privacy notice, terms of use, accessibility statement, cookie notice and code of conduct (`content/pages/privacy.md`, `terms.md`, `accessibility.md`, `cookies.md`, `code-of-conduct.md`). Each says it will be confirmed before sign-up opens. Before launch:
   - **Data Protection Officer** (dataprotection@dundee.ac.uk): confirm the University of Dundee as controller (and any arrangement with Abertay and St Andrews), the lawful bases (the notice uses public task, consent and contract, not legitimate interests, because the University is a public authority), the retention periods (it proposes 3 months for guest registrations, 24 months for funder interest, 90 days for sent emails and 6 years for the audit log, which also need building), the international transfer safeguards for Netlify, Resend, YouTube and Unsplash, and the email address for rights requests.
   - **Legal:** confirm the terms, especially the liability wording, the IP default for placements, the "general guidance, not formal advice" position for experts and givers, and the no-investment-promotions section.
   - **Accessibility:** commission a manual audit with screen readers and keyboard, then update the compliance status and dates in `accessibility.md`.
   - **Code of conduct:** agree who handles concerns, how fast, and the review route.
   - Remove the "will be confirmed" lines once each page is signed off.
5. **Placement wording:**
   - the learning agreement (`agreement_body` in `supabase/migrations/20261208120000_placements.sql`), the unpaid-work and minimum-wage notice, and the IP default, all `TODO-LEGAL`;
   - confirm with each university that the on-site checks (insurance, health and safety, risk assessment) match its placement policy.
6. **Badges.** Agree with each university how badges are issued. The site exports Open Badges 2.0 JSON for the university's own tool (Credly or Canvas Credentials). If the network ever issues badges itself, it first needs a public verification page at `/credentials/<id>`.
7. **Logos.** Get permission from each university before turning on `SHOW_PARTNER_LOGOS`.
8. **Governance copy.** Add a conflict-of-interest statement to the About page (who runs the network, and any other interests, including founderOS).
9. **Partners.**
   - Agree the support routes with the Centre for Entrepreneurship, the Legal Collaborative and Business Gateway (`src/app/admin/support/page.tsx`).
   - Agree the expert code of conduct and conflict-of-interest wording (`src/app/app/expert/expert-form.tsx`).
10. **FCA check.** Have someone who knows financial promotion rules read the funders page and the event copy. The build blocks obvious phrases (`npm run guard:fca`), but it isn't legal advice.

9a. **CfE content.** Ask the Centre for Entrepreneurship to check `/start`, `/programmes`, `/impact`, `/about`, `/experts`, `/projects` and `/co-founders`: the founder journey, contact address (`cfe` in `src/config/site.ts`), targets and governance roles. Confirm the Resource Map amounts in `src/config/resources.ts`, which change often.
9c. **Experts showcase.** `/experts` now lists Entrepreneurs in Residence and Professors in Practice from the universities' own public pages (`src/config/experts.ts`), with initials instead of photos. Before launch, email each person to confirm they're happy to be listed and that the summary is right, and ask whether they'd like to send a photo (save it under `public/experts/` and set `photo`). Remove anyone who says no. Check whether Kenny Fraser's 2021 Royal Society placement is still running, add David Heath (named in the July proposal) once there's a public role to link to, and add Abertay and St Andrews EiRs if they appoint any.
9f. **CfE contact form.** "Contact the CfE" buttons go to the Microsoft Form in `cfe.contactFormUrl`. If the form is replaced, change it there.
9d. **Proposed items.** Once the CfE decides on the operating-model ideas marked "Proposed", remove the markers from what's adopted and delete what isn't (search for `proposed` in `content/` and `src/`).
9e. **Look and name.** Grove is now the default; set `SITE_LOOK` only to choose another. Before launch, check "co-fndr" is clear to use (Companies House, a trade mark search and a domain), and commission a logo to replace the typed wordmark if wanted.
9g. **Studio pods.** Before quoting any outside startup or spinout for a pod: agree the fee model with the CfE and Finance, confirm with each module leader which pods their course accepts (`courseCodes` in `src/config/pods.ts`), and have the learning agreement and IP default checked for work done for a paying client (see A5). Students must earn credit or be paid; never unpaid work for a paying client.
9h. **Founder wanted.** Agree the listing and application process with Research and Innovation Services: who approves listings, the confidentiality agreement candidates sign, and how founder equity and licences are explained. Remove the three `example: true` listings in `src/config/founder-wanted.ts` before launch, and replace the "Apply to found this" link (the CfE form) with a proper application once one exists.
9i. **Playbooks.** Ask the CfE to check every step, timing and measure in `src/config/playbooks.ts` against how the programme actually runs, and to own updates (bump `playbookVersion`).
9j. **Give back.** Before launch: (1) have the giver code, the "general guidance, not formal advice" wording and the founder acknowledgement checked by the University's legal team, including whether volunteer givers need cover under the University's insurance; (2) agree with Alumni Relations how to invite alumni (the network sends no bulk email); (3) add `supporter_orgs`, `offers` and `offer_requests` to the data export in `export_my_data` (they are deleted with the account already, but not yet exported); (4) decide who in the CfE checks first offers and chases requests waiting more than a week (shown on `/admin/give`).
9b. **Photos.** The site uses credited Unsplash stock photos (`src/config/photos.ts`). Replace them with the network's own photos of real events and founders, with consent, as soon as there are some.
9k. **University inventions.** The 14 records are fictional. To load real ones:
    - Tell each partner's research and innovation team, and agree who confirms whether an invention is open to founders and who answers "Ask about this invention" (it goes to the CfE form for now).
    - Run `scripts/patents.sql` in Google BigQuery with your own Google account, checking the amount of data it will read first. Save the results as newline-delimited JSON.
    - Run `node scripts/import-patents.mjs <file>`, read the list of owner names it left out, and add any real ones to `src/config/patent-owners.json`.
    - Remove the `example-` entries from `src/config/inventions.ts`, and update the tests that search for example records (`tests/unit/inventions.test.ts`, `tests/e2e/public.spec.ts`).
    - Set `availability` only from written confirmation. Repeat the import each quarter.
    - To add a partner university: `src/config/universities.ts`, `src/config/patent-owners.json` and the name pattern in `scripts/patents.sql`.

## B. Accounts and services

11. **Domain and DNS.** Register the network's domain. The site and the email sender should share it, for example `network.example` and `hello@network.example`.
12. **Supabase.** Create the project in the London (eu-west-2) region on a paid plan with backups (the free plan pauses after a week of inactivity). Then:
    - `npx supabase link --project-ref <ref>`, then `npx supabase db push` to apply the migrations. **Don't load `supabase/seed.sql` into the hosted database**: it's demo data.
    - Auth → URL configuration: set the site URL, and add `https://<domain>/auth/confirm` as a redirect URL.
    - Auth → Email: custom SMTP through your email provider, and edit the magic-link template to use the network's name.
    - Auth → Rate limits: check the defaults for sign-in emails.
13. **Email provider** (the code supports Resend; any provider can be added behind `EmailSender` in `src/lib/email/sender.ts`):
    - Verify the domain with SPF, DKIM and DMARC records.
    - Create an API key limited to sending.
    - Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` and `EMAIL_FROM` (for example `co-fndr <hello@network.example>`). Automated emails must not come from or go to the CfE's shared inbox (entrepreneurship@dundee.ac.uk); it is only shown on the site as the public contact.
14. **Hosting** (Netlify or Vercel):
    - Connect the repo. The build command is `npm run build`.
    - Set the environment variables from `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SECRET_KEY` (server-only), `CRON_SECRET` (at least 32 random characters: `openssl rand -hex 32`), and the email variables.
    - Keep `FOUNDEROS_INTEGRATION_ENABLED=false` and `SHOW_PARTNER_LOGOS=false`.
    - Add the domain and turn on HTTPS. The site sends HSTS, so serve it only over HTTPS.
15a. **Social media accounts.** Create co-fndr's own LinkedIn page and Instagram (and YouTube/TikTok for founder stories if wanted), with the University's social media team, following its social media guidance note. Then set `NEXT_PUBLIC_SOCIAL_LINKEDIN`, `NEXT_PUBLIC_SOCIAL_INSTAGRAM`, `NEXT_PUBLIC_SOCIAL_YOUTUBE`, `NEXT_PUBLIC_SOCIAL_TIKTOK` on the host. Each channel appears in the footer only once its variable is set. Ask the University's and School of Business's social teams to reshare event posts (the "Post kit" on each event page, visible to admins, gives copy and an image).
15b. **Courses and spotlight upkeep.** Courses for credit are in `src/config/courses.ts` (check each term against dundee.ac.uk). Seminar series are in `src/config/spotlight.ts`: add times and rooms for the Business Seminar Series when confirmed. Free tools are in `src/config/perks.ts`: offers change often, so re-check each link termly.
15c. **Requests for Startups and matching.** Refresh the requests each term in `src/config/requests.ts`; change titles and text freely but keep ids stable, because members' profiles store them. Weekly match suggestions and the one-week "Did you meet?" check-in show in the members' area only. To email them, add a weekly scheduled job once email sending is set up (section C), and send only to members who opted in.
15. **Rate limiting.** The funder interest form and the sign-in form are public. Turn on the host's rate limiting or firewall rules for `POST` requests to `/funders` and `/join`. If spam appears, add a CAPTCHA that respects privacy and accessibility.

## C. Scheduled jobs

Turn these on in Supabase (Database → Cron, using `pg_cron`) once the site is live. Job 20 calls the site; the others run in the database.

16. Daily: `select public.expire_intro_requests();` expires introduction requests unanswered after 21 days.
17. Daily: `select public.flag_overdue_checkins();` flags placements with overdue check-ins.
18. Hourly: `select public.send_event_reminders();` queues reminders the day before each event.
19. Daily, **only after the privacy notice is live**: `select public.process_inactive_accounts();` warns and then deletes accounts inactive for 12 months. Dry run first: `select count(*) from public.profiles where last_active_at < now() - interval '12 months';`.
20. Every 5 minutes: send the outbox. Make a `POST` to `https://<domain>/api/cron/outbox` with the header `Authorization: Bearer <CRON_SECRET>`. Use your host's scheduler (Netlify scheduled functions or Vercel cron), or Supabase `pg_cron` with `pg_net`. Until `EMAIL_PROVIDER` is set, emails are marked sent by a mock and nothing is delivered. Check for failures with `select * from public.outbox where status = 'failed';`.

## D. First people in

21. **First network admin.** Sign in once on the live site, then in the Supabase SQL editor:
    ```sql
    insert into public.user_roles (user_id, role, status, approved_at)
    select id, 'admin', 'approved', now() from auth.users where email = '<your email>';
    ```
    Add a second admin the same way, so the network never depends on one person. After that, approve university contacts and everyone else in the app at `/app/approvals`.
22. **Real modules and events.** Module leaders register their modules. The network team adds the first events in `/admin/events`.
23. **Deletion requests by email.** An admin runs `select public.delete_user_account('<user id>', 'request by email');` in the SQL editor. Find the ID on the Members admin page or in `auth.users`.

## E. Testing before launch

24. **Click through with real sign-in** on a staging copy (a second Supabase project plus a preview deploy), because these screens can't be browser-tested in the build environment:
    1. Sign up as a student and edit your profile.
    2. Request an introduction, and accept it as the other person.
    3. Post a role, approve it as admin, apply, and accept the application.
    4. Register a module as a module leader, post a brief as a founder, approve it as admin, and add the module as a student. Then: confirm the student, approve the match, apply, approve the application, and accept the agreement as all three people.
    5. Check in, give feedback, complete the placement, claim the credential, and download the register and figures.
    6. Apply as an expert, approve, assign, and log hours.
    7. Create an event, register, cancel, and see the waiting list move up.
    8. Draft a story, ask for sign-off, sign it off, and publish.
    9. Download your data, then delete the account.
    Check that each email arrives.
25. Once a staging Supabase exists, add Playwright tests for those journeys (spec section 15). Today they're covered by database-level tests in `tests/db/`.
26. An accessibility check of the signed-in screens with a screen reader and keyboard only. The automated axe checks cover the public pages.
27. Run `node scripts/perf-check.mjs https://<domain>` after launch and compare with `docs/network/performance.md`.

## F. The demo site (not the launch)

28. The demo at `co-fndr.netlify.app` uses its own Supabase project, "tayside-founder-network-demo", filled with the fictional seed data. Visitors sign in as demo people at `/demo`. Before launch, create a **separate** production project (section B). Never point the demo at real data, and never turn on `DEMO_MODE` on the real site.
29. To reset the demo after people have changed things, ask Claude to reload it, or in the demo project's SQL editor: truncate the public tables and delete from `auth.users`, run `supabase/seed.sql`, then set the demo password again (see DECISIONS, "Demo site with a database").
