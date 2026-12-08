# CLAUDE.md: founderOS

Read this first in every session.

## What founderOS is

founderOS (formerly "Gumption") is an AI cofounder platform for early-stage and student founders and small businesses. Each founder works with **Sol** (powered by Claude, via the Claude Agent SDK), which does marketing, admin, compliance and simple website/app builds overnight, with **founder approval on everything external**.

Core product decisions (do not change without asking):
- **Evidence-gated roadmap:** Idea → Evidence → Build → Launch → Grow. Founders validate demand before building.
- **Founders own their infrastructure** (their GitHub, Supabase, Stripe, domain), not the platform.
- **Credits-based billing:** customer payments fund API costs; never pay before the customer pays.
- **Departments:** Build, Grow, Customers, Run, Stay legal, Raise, each with dedicated subagents.
- **Two onboarding paths:** "Start up" (from scratch) and "Keep going" (import an existing business).
- **Honest marketing only:** no AI avatars, no fake testimonials, no undisclosed AI endorsements.

## Repo map

| Path | What it is |
|---|---|
| `CLAUDE.md` | This file |
| `AUTONOMOUS-RUN.md` | Standing rules for working without stopping, and hard limits |
| `DECISIONS.md` | Log of every non-trivial decision, newest first |
| `docs/network/BRIEF-network.md` | Brief for the Founder Network website and founderOS network features |
| `docs/network/SPEC-network.md`, `PHASES-network.md` | To be written by Claude Code from the brief, then reviewed |
| `SPEC.md`, `PHASES.md`, `SPEC-additions.md`, `PHASES-additions.md` | Original product spec and phases (see "Missing from this repo" in README) |

## Rules that always apply

1. **Follow `AUTONOMOUS-RUN.md`.** No real money spent, no external API keys created, no production deployments, no real emails or messages sent. Build those parts against mocks and write handoff steps.
2. **The Founder Network is separate.** The network website lives in its own repo (`founder-network-site`) with its own database, auth and branding. Nothing in founderOS may be required for the network to work. All network features here sit behind `features.network.*` flags, **off by default**.
3. **Stop for review** at the checkpoints the brief lists. Carry on through routine work without stopping.
4. **Log decisions** in `DECISIONS.md` with the date, the decision, the reason, and alternatives considered.
5. **Never commit secrets.** This repo is public. Use `.env.local` (git-ignored) and document variables in `.env.example`.
6. **UK context:** UK GDPR, FCA financial promotion rules (no content inviting investment), UK English in copy.

## Decision precedence

When documents disagree: spec > design brief > existing conventions > codebase patterns > the simplest reversible option. Log which one you followed.
