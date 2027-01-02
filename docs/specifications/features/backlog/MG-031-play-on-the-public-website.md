# MG-031 — Play on the public website

**Status:** Backlog
**Priority:** High

## User story

As a player,
I want to open the collection at a public web address,
so that I can play without installing anything.

## Context

The web build already exists (MG-016). The owner chose Firebase Hosting with its free
default address.

Sources: [deployment decisions](../../../decisions/2026-12-31-deployment.md), questions 1
and 2, and [Publishing the web version](../../../technical/web-publishing.md)

## Acceptance criteria

- [ ] Given the public address, when a player opens it, then the collection is shown and
  Bow and arrow can be played.
- [ ] Given a change is merged into `main` and its checks pass, then the public site is
  updated without any manual step.
- [ ] Given a check or the build fails, then the public site does not change.
- [ ] Given a pull request from this repository passes its checks, then a test address for
  it is posted on the pull request.
- [ ] Given a pull request comes from a fork, then nothing is published.
- [ ] Given a new version is published, when a player opens or reloads the site, then they get the new
  version.

## Constraints

- The access key is kept in GitHub's encrypted secrets, never in the repository.
- The key can only manage hosting, not player accounts.
- Stay on the free plan unless the owner decides otherwise.

## Out of scope

- Signing in (MG-006).
- A purchased domain name, which the owner will reconsider with provider ads (MG-030).
- Publishing the mobile apps.

## Open questions

- The owner must create the Firebase project and add the key before anything can be
  published. The steps are in
  [Publishing the web version](../../../technical/web-publishing.md).
