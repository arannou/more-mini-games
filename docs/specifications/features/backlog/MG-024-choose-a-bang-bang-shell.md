# MG-024 — Choose a Bang! Bang! shell

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to choose between a standard, a powerful and a light shell,
so that I can match my shot to the situation.

## Context

The description lists shells whose explosions differ in size and strength. It asks for
their exact characteristics to be confirmed.

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given it is a player's turn, then they can choose a standard, a powerful or a
  light shell before firing.
- [ ] Given a shell is selected, then its name is visible.
- [ ] Given a player has not chosen a shell in the game, then the standard shell is
  selected.
- [ ] Given a powerful shell explodes, then its explosion is larger than that of a
  standard shell.
- [ ] Given a light shell explodes, then its explosion is smaller than that of a
  standard shell.
- [ ] Given explosions dig craters (MG-022), then the size of the crater matches that of
  the explosion.
- [ ] Given a shell has limited uses, then the number left is visible, and it cannot be
  selected when none is left.

## Constraints

- Both players have the same shells at the start of a game.
- The shells can be chosen by touch and with a mouse.

## Out of scope

- The special weapon (MG-025).
- Buying or unlocking weapons.

## Open questions

- Depends on MG-021.
- See the [decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md),
  question 9.
