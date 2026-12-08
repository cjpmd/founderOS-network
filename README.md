# Founder Network website

The website for an inter-university founder network (Dundee, Abertay, St Andrews to start): co-founder matching, credit-bearing student projects and placements, expert sharing across universities, funder events and founder stories.

Working name "Tayside Founder Network", set in `src/config/site.ts`. The site uses the network's own name and branding, not the founderOS product's.

**Status:** all eight phases built and tested; ready for the launch checklist in `HANDOFF.md`. See `docs/network/PHASES-network.md` for what's in each phase and how the spec's acceptance criteria are met.

## Start here

- `CLAUDE.md`: how to work in this repo
- `docs/network/SPEC-network.md`: what's being built
- `docs/network/PHASES-network.md`: build plan and progress
- `DECISIONS.md`: decisions so far
- `HANDOFF.md`: the launch checklist (everything that needs doing by hand)
- `docs/network/data-map.md`, `dpia-outline.md`: data protection
- `docs/network/performance.md`: page speed results

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, row-level security, magic-link auth) · Vitest · Playwright + axe.

## Run it locally

You need Node 22+ and Docker (for the local Supabase stack).

```bash
npm install
npx supabase start            # local Postgres, auth and a mail viewer
npx supabase db reset         # applies migrations and supabase/seed.sql
cp .env.example .env.local    # then paste the URL and publishable key that `supabase start` printed
npm run dev                   # http://localhost:3000
```

- Sign-in links go to the local mail viewer at http://127.0.0.1:54324, not to real inboxes.
- Demo accounts use the reserved `.example` domains, for example `ailsa.example@dundee.example` is the network admin. To sign in as a demo user, request a link for their address on `/join` and open it in the mail viewer.
- Emails the app itself would send (introductions, approvals) appear at `/dev/outbox` when you're signed in as an admin. Nothing is delivered unless `EMAIL_PROVIDER` is set; see HANDOFF section B.

## Tests

```bash
npm run test:unit    # pure logic (eligibility, matching, figures, email)
npm run test:db      # privacy rules and seed data against plain Postgres
npm run test:e2e     # pages, forms and accessibility (builds and starts the app)
npm run guard:fca    # fails if any copy reads as an invitation to invest
npm run lint && npm run typecheck
```

The database tests need a Postgres 15+ server. They use `DATABASE_URL` (default `postgres://postgres:postgres@localhost:5432/postgres`) and create and drop a throwaway database per test file. They don't need Docker or Supabase: `tests/db/supabase-shim.sql` stands in for the few Supabase pieces the migrations use.

For end-to-end tests, run `npm run build` first. If Playwright's own browser isn't installed, point it at Chrome: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.

Page speed: `npm run build && npm start`, then `node scripts/perf-check.mjs`.

## Changing the demo data

Edit `scripts/generate-seed.mjs`, then run `npm run seed:generate`. Don't edit `supabase/seed.sql` by hand.

## Not in this repo

The founderOS app (separate repo). Part B of the brief is built there. On this site, founderOS integration stays hidden unless `FOUNDEROS_INTEGRATION_ENABLED=true`.
