# Data map

What personal data the network website holds, why, on what lawful basis and for how long.

**Status:** draft for the data protection officer. Items marked `TODO-LEGAL` need a decision before launch.

## Who is responsible

- **Controller:** `TODO-LEGAL`. Probably the University of Dundee as lead partner, with a data-sharing or joint-controller agreement with Abertay and St Andrews when they join. Partner firms and funders are not controllers.
- **Processors:**
  - Supabase: database and sign-in. Choose the EU (London or Frankfurt) region.
  - Hosting provider: `TODO` (see HANDOFF).
  - Email provider: `TODO`, once real email replaces the outbox.
- **Storage:** everything is in one Postgres database. There is no file storage, and no analytics or advertising cookies. The only cookies are the sign-in session cookies.

## Lawful bases used

- **Legitimate interests (LI):** running the network for its members. Balancing test in the DPIA.
- **Contract (C):** providing the service a member signed up for under the terms.
- **Consent (Co):** the funder interest form, and showing a profile to other members (off by default).
- **Public task (PT):** may apply where a university processes data for its own teaching (placements, credit). `TODO-LEGAL`: confirm with each university.

## Data by area

| Data | Where (table) | Who can see it | Basis | Kept for |
|---|---|---|---|---|
| Email address, sign-in times | `auth.users` | The person; admins; released to a contact only after an accepted introduction, application, placement, expert match or venture team | C | Until deletion |
| Name, course or role, bio, links, skills, sectors, hours, what they're looking for | `profiles` | The person. Other members only if they turn on "visible". University contacts for their own university. Admins | C, Co (visibility) | Until deletion, or 12 months' inactivity plus warnings |
| University, affiliation, graduation year, 18+ confirmation | `profiles` | As above | C | As above |
| Roles (expert, module leader, university contact, funder partner, admin) | `user_roles` | The person; admins; university contacts for their university | LI | Until deletion; revoked roles kept for audit |
| Ventures and team membership | `ventures`, `venture_members` | Team; members (name and one-liner); experts matched to the venture | C | Until the venture or the last team member is deleted |
| Introduction requests and notes | `intro_requests` | The two people; admins | C | Until either person is deleted. Unanswered requests expire after 21 days but are kept |
| Trial sprints | `trial_sprints` | Sprint members; admins | C | Until fewer than two members remain |
| Role posts and applications (note) | `roles_posts`, `role_applications` | Venture team and applicant; members see approved posts | C | Until deletion |
| Reports about content | `reports` | Reporter; admins | LI | Until the reporter is deleted |
| Modules | `modules`, `module_enrolments` | Module leader, enrolled students, university contacts, admins | PT / LI | Until deletion |
| Briefs and match suggestions | `briefs`, `match_suggestions` | Venture team; confirmed students on matching modules; module leaders; admins | LI | Until the venture is deleted |
| Placements, agreements, safety checklist, check-in answers, founder feedback | `placements`, `placement_agreements`, `placement_checkins`, `placement_feedback` | Student, venture team (after approval), module leader, university contacts, admins | PT / C | Until the student is deleted. `TODO-LEGAL`: agree a fixed period with universities (for example the end of the academic year after completion) |
| Credentials | `credentials` | Student; module leader; university contacts; admins | C | Until the student is deleted |
| Expert application and conflict declaration; hours | `experts`, `expert_hours` | Expert; admins; hours totals by university to university contacts | LI | Until deletion |
| Requests for an expert | `expert_requests` | Venture team, assigned expert, admins | C | Until the venture is deleted |
| Event registrations (members); guest name and email | `event_registrations` | The person; admins | C / Co (guests) | `TODO`: delete guest details 3 months after the event |
| Founder stories, transcripts | `stories` | Public once published with the founder's sign-off | Co (founder sign-off) | Until unpublished and deleted |
| Funder interest (name, organisation, email, message) | `funder_interest` | Admins | Co | `TODO`: 24 months from last contact |
| Support requests | `support_referrals` | The person; admins | C | Until deletion |
| Emails sent (mocked) | `outbox` | Admins; the recipient's own copy in their data export | LI | Deleted with the account. `TODO`: purge sent rows after 90 days once real email is on |
| Audit log (who did what, with record IDs) | `audit_log` | Admins only | LI (accountability) | `TODO`: 6 years. The link to the person is cleared when they're deleted |

## Data we don't collect

No date of birth, home address, photos or special category data. People confirm they are 18 or over; we store when they confirmed, not their age. Founder feedback on a placement is not a grade: marking stays with the university.

## People's rights

- **Access and portability:** members download everything as JSON from "Account and data" (`export_my_data`).
- **Erasure:** members delete their account themselves, and it happens straight away (`delete_my_account`). If someone asks by email, an admin runs `select public.delete_user_account('<user id>', 'request by email');` in the database. Shared ventures pass to another team member. Records the person created for others (briefs, check-ins) are kept, without the link to them.
- **Rectification:** members edit their profile. Admins change university, affiliation and membership.
- **Objection and restriction:** handled by the network team. An admin can suspend an account.
- **Inactivity:** after 12 months without signing in, people get a warning, a second warning two weeks later, and deletion two weeks after that (`process_inactive_accounts`, run daily). Admin accounts are excluded.
