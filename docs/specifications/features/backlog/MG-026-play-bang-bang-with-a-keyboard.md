# MG-026 — Play Bang! Bang! with a keyboard

**Status:** Backlog
**Priority:** TBD

## User story

As a player who uses a keyboard,
I want to aim, choose a weapon and fire with keys,
so that I can play Bang! Bang! without a mouse or a touch screen.

## Context

The description does not cover controls. Classic Reload says the original is played with
the arrow keys, plus and minus, and Space. Bow and arrow can already be played with a
keyboard (MG-013).

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given it is a player's turn, when they press the Left or Right arrow key, then the
  angle changes.
- [ ] Given it is a player's turn, when they press the Up or Down arrow key, then the
  power goes up or down.
- [ ] Given an arrow key is held, then the value keeps changing until the key is
  released or the limit is reached.
- [ ] Given it is a player's turn, when they press Space, then the shot is fired.
- [ ] Given several weapons are available (MG-024), then the player can choose one with
  the keyboard.
- [ ] Given a game is being played, when a player presses M or Escape, then the menu
  opens.
- [ ] Given the game's detail page is open, then the keyboard controls are explained.

## Constraints

- Mouse and touch controls keep working.
- M, Escape and Space behave as in Bow and arrow: Escape closes an open menu, and Space
  presses the focused button in menus and dialogs without firing.
- Both players use the same keys, each on their own turn.

## Out of scope

- Letting the player change the keys.
- Game controllers.

## Open questions

- Depends on MG-021.
