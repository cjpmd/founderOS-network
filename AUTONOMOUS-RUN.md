# AUTONOMOUS-RUN.md

Standing instructions for building without pausing for questions between review checkpoints.

> Reconstructed summary. If the original AUTONOMOUS-RUN.md from the earlier build exists, replace this file with it.

## How to decide without asking

1. Spec (`SPEC*.md`) wins.
2. Then the design brief.
3. Then existing conventions in the repo.
4. Then patterns already in the codebase.
5. Otherwise, choose the simplest option that is easy to reverse.

Log every non-trivial decision in `DECISIONS.md`.

## Hard limits (never do these, even if a spec seems to ask)

- Spend real money or trigger real charges.
- Create external API keys or accounts.
- Deploy to production.
- Send real emails, SMS or social posts to real people.
- Delete or overwrite data outside local development.

For any feature that needs one of these, build it against a mock, put it behind a flag, and write the exact manual steps in `HANDOFF.md`.

## When to stop

- At the review checkpoints named in the brief or spec.
- When a decision can't be undone and could reasonably go either way.
- When tests fail and the fix would change agreed behaviour.

Otherwise keep going, commit in small steps with clear messages, and summarise at each checkpoint.
