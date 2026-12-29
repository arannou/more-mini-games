# MG-016 — Build every target automatically

**Status:** Backlog
**Priority:** TBD

## User story

As a maintainer,
I want the app to be built automatically for every target, mobile and desktop,
so that I always know each version can be produced.

## Context

Only the web build exists (`npm run build`). Capacitor is planned for iOS and
Android, but no native project is in the repository, so those
targets come later. On desktop, the app is played in a browser, so the web build
covers it. Targets can be delivered one at a time, starting with the web.

Source: [Decisions of 2026-12-29](../../../decisions/2026-12-29-ci-builds-and-keyboard-menu.md),
questions 2 and 3

## Acceptance criteria

- [ ] Given a pull request or a push to `main` passes the checks of MG-015, then the
  web, Android and iOS builds run.
- [ ] Given a target builds, then its result can be downloaded from the run.
- [ ] Given one target fails, then the run is reported as failed, names that target,
  and the other targets still finish.
- [ ] Given the Android and iOS builds run for `main` or a pull request from this
  repository, then they are signed.
- [ ] Given a pull request comes from a fork, then its mobile builds are unsigned.
- [ ] Given the Android and iOS builds run, then they use the web build of the same
  commit.

## Constraints

- Android and iOS builds need Capacitor and its native projects to be added first.
- iOS builds need a macOS runner, and signing them needs a paid Apple developer
  account.
- Keep signing credentials in GitHub encrypted secrets. They must never be stored in the repository or be available to
  pull requests from forks.
- Stay within the free GitHub Actions allowance.

## Out of scope

- Publishing or deploying the builds (MG-017).
- Testing on real devices.
- An app to install on Windows, macOS or Linux.

## Open questions

- None
