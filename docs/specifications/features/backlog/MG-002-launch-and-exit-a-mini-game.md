# MG-002 — Launch and exit a mini-game

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to start a selected mini-game and return to the collection,
so that I can play a game and choose another one afterward.

## Context

The product overview places the Play action on the game's detail page, gives
the game the full screen after launch, and provides a quit link in the game's
own menu.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [ ] Given a playable game's detail page is open, when the player chooses
  Play, then that game starts and takes the available screen.
- [ ] Given a game is running, when the player opens its in-game menu and
  chooses to quit, then the game ends and the main collection is shown.
- [ ] Given a game is running, then the way to quit it is available from its
  in-game menu.

## Constraints

- The game must work with the input methods supported by its target platform.
- Keep each mini-game's own menu and the collection navigation behavior
  distinct.

## Out of scope

- Pausing, restarting, or saving a game session.

## Open questions

- Should quitting an active game ask for confirmation? : yes
- Should quitting return to the collection or the game's detail page? : to the collection
