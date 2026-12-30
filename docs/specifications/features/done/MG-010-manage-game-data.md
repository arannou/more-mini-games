# MG-010 — Manage game data

**Status:** Done
**Priority:** TBD

## User story

As a player,
I want to understand and manage how my game data is stored,
so that I know what data the collection keeps.

## Context

The product overview lists data storage under settings without describing
storage choices or data lifecycle.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [x] Given the player opens data settings, then the available data-storage
  information and controls are shown.
- [x] Given the player changes an available data setting, then the app applies
  the selected behavior and confirms the result.

## Constraints

- Explain any action that deletes or resets player data before it is
  confirmed.
- Do not claim that data is synchronized or backed up unless that behavior is
  implemented.

## Out of scope

- Cloud synchronization or account migration.

## Answered questions

- Does this setting control local storage, account data, save deletion, or
  another behavior? Settings and high scores are stored on the device, and the
  player can delete them ([decisions of 2026-12-30](../../../decisions/2026-12-30-remaining-questions.md), question 3).
- Which data can the player view, export, or delete? One button deletes all of it.
  The high scores are shown on each game's page. There is no export.
