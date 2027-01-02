# MG-026 — Play Bang! Bang! with a keyboard

**Status:** Backlog
**Priority:** TBD

## User story

As a player who uses a keyboard,
I want to aim and fire with keys,
so that I can play Bang! Bang! without a mouse or a touch screen.

## Context

The PDF description does not cover controls. Classic Reload says the original is played
with the arrow keys, plus and minus, and Space. Bow and arrow can already be played with
a keyboard (MG-013).

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 6

## Acceptance criteria

- [ ] Given it is a player's turn, when they press the Left or Right arrow key, then the
  angle changes by the selected step.
- [ ] Given it is a player's turn, when they press the Up or Down arrow key, then the
  velocity goes up or down by the selected step.
- [ ] Given an arrow key is held, then the value keeps changing until the key is
  released or the limit is reached.
- [ ] Given it is a player's turn, then they can choose the step, 0.1, 1 or 10, with the
  keyboard.
- [ ] Given it is a player's turn, when they press Space, then the shot is fired.
- [ ] Given a match is being played, when a player presses M or Escape, then the menu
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
