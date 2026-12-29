# MG-017 — Study deployment options

**Status:** Backlog
**Priority:** TBD

## User story

As a maintainer,
I want a comparison of the ways and platforms to deploy the app,
so that I can choose the best one at the lowest cost.

## Context

The app is not deployed anywhere. Firebase is already chosen for sign-in and high
scores ([decisions of 2026-12-28](../../../decisions/2026-12-28-first-playable-slice.md),
question 9), so its hosting is one of the candidates.

## Acceptance criteria

- [ ] Given the study is finished, then a dated report is in
  `docs/technical/studies/` and follows that folder's rules.
- [ ] The report covers the web, including its use in a desktop browser, Android and
  iOS.
- [ ] For the web, it compares at least GitHub Pages, Firebase Hosting, Cloudflare
  Pages and Netlify.
- [ ] For each option, it gives the one-off and recurring costs, the limits of the
  free tier, how it deploys from GitHub, and how to go back to an earlier
  version. Prices and limits have a source and the date they were checked.
- [ ] It recommends one option per target, with the total yearly cost, and lists the
  accounts and secrets needed.
- [ ] The choices left to the owner are written as questions in `docs/decisions/`.

## Constraints

- Cost comes first: prefer free options, and point out unavoidable fees such as
  store developer accounts.
- Every option must be able to deploy from GitHub.
- Consider advertising (MG-012), since some free plans forbid commercial use.

## Out of scope

- Creating accounts, buying anything, or setting up a deployment.

## Open questions

- None
