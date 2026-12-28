# MG-001 — Browse the game collection

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to browse the available mini-games and view their details,
so that I can choose a game I want to play.

## Context

The product overview describes a main screen with a game icon for each
available mini-game and a detail page for each selection.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [ ] Given the game collection is open, when it is displayed, then each
  available mini-game has a selectable icon.
- [ ] Given a game icon is selected, when its detail page opens, then the page
  shows the game's title, an in-game picture, and a textual synopsis.
- [ ] Given the game detail page is open, when the player reviews it, then the
  controls are explained and a Play action is available.

## Constraints

- The collection is the main screen of the game collection.
- Do not show games as available when they cannot be started.

## Out of scope

- Signing in or changing settings.
- Starting or implementing an individual mini-game.

## Open questions

- Which games are considered available before their first playable release? : "bow and arrow" only
- What should be shown for a game that is planned but not yet playable? : nothing
