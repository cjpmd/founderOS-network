# CLAUDE.md: Founder Network website

Read this first in every session.

## What this repo is

This repo (`cjpmd/founderOS-network`) is the **Founder Network website**: the public home of an inter-university founder network (University of Dundee first, then Abertay and St Andrews). Working name: "Tayside Founder Network". Keep the name in config, as it will change.

The website does six things:
1. **Skills exchange:** experts from member universities and partner firms help founders anywhere in the network.
2. **Funder connection:** funders meet founders at events and through introductions. Never investment listings.
3. **Talent & co-founders:** cross-campus co-founder matching and a roles board.
4. **Credit-bearing projects & placements:** universities match students who need academic credit to real venture briefs.
5. **Hands-on support:** routes founders to the University of Dundee Centre for Entrepreneurship (CfE) and partners.
6. **Founder stories:** behind-the-scenes video content about network founders.

The full brief is in `docs/network/BRIEF-network.md`. Part A of the brief is built here. Part B is for the founderOS app, which lives in a **different repo**. Do not build Part B here.

**Despite the repo name, this is not founderOS.** The website carries the network's own name and branding. founderOS (an AI cofounder product) is an optional integration, hidden unless `FOUNDEROS_INTEGRATION_ENABLED=true`. The website must work fully without it.

## Repo map

| Path | What it is |
|---|---|
| `CLAUDE.md` | This file |
| `AUTONOMOUS-RUN.md` | Standing rules for working without stopping, and hard limits |
| `DECISIONS.md` | Log of every non-trivial decision, newest first |
| `docs/network/BRIEF-network.md` | The brief |
| `docs/network/SPEC-network.md`, `PHASES-network.md` | To be written from the brief, then reviewed before any code |

## Rules that always apply

1. **Follow `AUTONOMOUS-RUN.md`.** No real money spent, no external API keys created, no production deployments, no real emails or messages sent. Build those parts against mocks and write handoff steps in `HANDOFF.md`.
2. **Stop for review** at the checkpoints the brief lists. Carry on through routine work without stopping.
3. **Log decisions** in `DECISIONS.md` with the date, the decision, the reason, and alternatives considered.
4. **Never commit secrets or personal data.** This repo is public. Use `.env.local` (git-ignored) and document variables in `.env.example`. Seed data must be obviously fictional.
5. **UK context:** UK GDPR, FCA financial promotion rules (no content inviting investment), WCAG 2.2 AA, UK English in copy.
6. **The academic owns assessment.** For credit-bearing placements the network only matches and records; module leaders approve every placement and do all marking.

## Decision precedence

When documents disagree: spec > brief > existing conventions > codebase patterns > the simplest reversible option. Log which one you followed.
