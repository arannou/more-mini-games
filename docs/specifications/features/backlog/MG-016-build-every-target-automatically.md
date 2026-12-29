# MG-016 — Build every target automatically

**Status:** Backlog
**Priority:** TBD

## User story

As a maintainer,
I want the app to be built automatically for every mobile and desktop target,
so that I always know each version can be produced.

## Context

Only the web build exists (`npm run build`). Capacitor is planned for iOS and
Android, but no native project is in the repository, and no desktop packaging has
been chosen. Targets can be delivered one at a time, starting with the web.

## Acceptance criteria

- [ ] Given a pull request or a push to `main` passes the checks of MG-015, then the
  web, Android, iOS and desktop builds run.
- [ ] Given a target builds, then its result can be downloaded from the run.
- [ ] Given one target fails, then the run is reported as failed, names that target,
  and the other targets still finish.
- [ ] Given the Android and iOS builds run, then they use the web build of the same
  commit.

## Constraints

- Android and iOS builds need Capacitor and its native projects to be added first.
- iOS builds need a macOS runner. Signed iOS and Android builds need developer
  credentials, which must never be stored in the repository or be available to
  pull requests from forks.
- Stay within the free GitHub Actions allowance.

## Out of scope

- Publishing or deploying the builds (MG-017).
- Testing on real devices.

## Open questions

- What does "desktop" mean: the web app in a desktop browser, or an app to
  install on Windows, macOS and Linux? Asked in the
  [decisions of 2026-12-29](../../../decisions/2026-12-29-ci-builds-and-keyboard-menu.md), question 2.
- Should mobile builds be signed from the start? Same file, question 3.
