# DECISIONS.md

Newest first. Format: date · decision · why · alternatives.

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
