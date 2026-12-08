# DPIA outline

An outline for the data protection impact assessment. The data protection officer should complete and sign it off before launch. See `data-map.md` for the data itself.

## 1. Why a DPIA

The site matches students, staff, graduates and outside partners across three universities. It records placements that count towards academic credit, and shares contact details between people who don't yet know each other. Some users are students in a power relationship with their module leader. A DPIA isn't strictly required (no special category data, no large-scale monitoring), but it's good practice and the universities will expect one.

## 2. Description of the processing

- **Purpose:** an inter-university founder network covering:
  - co-founder and talent matching, and a roles board;
  - credit-bearing projects and placements;
  - expert help across universities;
  - meeting funders at events (no investment listings);
  - referrals for hands-on support;
  - founder stories.
- **People:** students (18 and over), staff and recent graduates of member universities; experts from partner firms; funders; members of the public who register for public events.
- **Data:** see `data-map.md`.
- **Flow:**
  1. Sign-in by magic link to a university email.
  2. The profile is hidden by default.
  3. Contact details are released only after both sides agree, an application is accepted, or a module leader approves a placement.
  4. Emails go through the network's own email provider.
- **Technology:** Next.js website; Supabase (Postgres with row-level security, sign-in). All access rules are enforced in the database and covered by automated tests.

## 3. Consultation

`TODO`: the universities' data protection officers, students' associations, the Centre for Entrepreneurship, and a sample of students and founders.

## 4. Necessity and proportionality

- **Data minimisation:** no date of birth, address, photos or special category data. Profiles hold only what's needed to find collaborators.
- **Defaults:** profiles hidden, emails never shown before agreement, small numbers hidden in figures.
- **Lawful bases:** listed in `data-map.md`. The legitimate interests balancing test is `TODO`.
- **Transparency:** privacy notice at `/privacy`, linked from sign-up, the funder form and the account page.
- **Rights:** self-service data download and account deletion, and an inactivity clean-up after 12 months.
- **Processors:** Supabase and the hosting provider, under data processing agreements. Data stays in the UK or EU.

## 5. Risks and measures

| Risk | Likelihood / severity | Measures in the site | Remaining |
|---|---|---|---|
| Contact details used for unwanted contact or harassment | Possible / significant | Emails released only after mutual agreement; report button; admins can suspend; introductions expire | Low |
| Student pressured into an unsuitable or unpaid placement | Possible / significant | Module leader must approve; three-way agreement; safety checklist; check-ins flag problems to the module leader; minimum wage notice (`TODO-LEGAL` wording) | Low to medium, depending on university processes |
| Founder feedback treated as a grade | Possible / minimal | Labelled "not a grade" everywhere; marking stays with the university | Low |
| University research IP disclosed through a brief or story | Possible / significant | Staff ventures held until the research and innovation team's check; story sign-off | Low |
| Small figures identify a person | Possible / minimal | Numbers 1 to 4 hidden; rates need at least 5 behind them; university contacts see only their own university | Low |
| Funders treated as investment promotion (FCA) | Possible / significant | No investment listings; banned-phrase check in the build; funders meet founders only at events | Low |
| Over-retention | Likely without action / minimal | Inactivity deletion; account deletion; `TODO` fixed periods for placements, guests, funders, outbox, audit log | Medium until those periods are agreed |
| Unauthorised access by staff | Unlikely / significant | Admin role needs approval; every decision in the audit log; at least one admin always kept | Low |
| Data breach at a processor | Unlikely / significant | UK/EU region; data processing agreements; no secrets in the repo; least-privilege database functions | Low |
| Wrong person gets a university's register | Unlikely / significant | Register and figures limited to that university's approved contacts by database rules, with tests | Low |

## 6. Sign-off

| Item | Name and date |
|---|---|
| Measures approved by | `TODO` |
| Remaining risks approved by | `TODO` |
| DPO advice | `TODO` |
| Review date | `TODO` (suggest after the first academic year) |
