# US-EXAMPLE-001 — Launch a mini-game

> Example only. This is not an approved product requirement.

**Status:** Backlog
**Priority:** Medium

## User story

As a player,
I want to choose and start a mini-game,
so that I can begin playing from the game collection.

## Context

This example shows how to write one player outcome as a separate user-story
file. Replace it with an approved product story before treating it as planned
work.

## Acceptance criteria

- [ ] Given the game collection is open, when I choose an available game, then
  that game's opening screen is shown.
- [ ] Given the opening screen is shown, when I choose to start, then a new
  game session begins.
- [ ] Given a game session is active, when I return to the collection, then
  the collection is shown and I can start a game again.
- [ ] The choice and start controls work with the input methods supported by
  the target, including touch on mobile.

## Constraints

- Keep the story outcome consistent between the browser build and configured
  Capacitor targets.
- Use accessible web controls for any HTML-based collection or start menu.

## Out of scope

- Saving progress between app launches.
- Adding a new game to the collection.

## Open questions

- Which mini-games are available in the first release?
