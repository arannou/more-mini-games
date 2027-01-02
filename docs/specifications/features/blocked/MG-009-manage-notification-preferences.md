# MG-009 — Manage notification preferences

**Status:** Blocked
**Priority:** TBD

## User story

As a player,
I want to manage notification preferences,
so that I can control which game notifications I receive.

## Context

The product overview lists notifications under settings but does not describe
notification types or behavior.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [ ] Given the player opens notification settings, then supported
  notification preferences are shown.
- [ ] Given the player changes a preference, then the app follows that choice
  for the corresponding notification type.

## Constraints

- Request device notification permission only if a selected feature requires
  it, and explain the reason to the player.

## Out of scope

- Defining notification campaigns or schedules.

## Blocker

Not ready: the app sends no notifications for now
([decisions of 2026-12-30](../../../decisions/2026-12-30-remaining-questions.md), question 2). To continue, the owner must decide
which notifications the app sends, and answer the questions below.

## Open questions

- Which notifications will the app send?
- Which preferences can the player control?
- When should the operating system permission be requested?
