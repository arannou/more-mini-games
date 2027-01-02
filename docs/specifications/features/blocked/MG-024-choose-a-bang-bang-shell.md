# MG-024 — Choose a Bang! Bang! shell

**Status:** Blocked
**Priority:** TBD

## User story

As a player,
I want to choose between a standard, a powerful and a light shell,
so that I can match my shot to the situation.

## Context

The PDF description lists shells whose explosions differ in size. The owner chose to
have only one type of shell for now.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 9

## Acceptance criteria

- [ ] Given it is a player's turn, then they can choose a standard, a powerful or a
  light shell before firing.
- [ ] Given a shell is selected, then its name is visible.
- [ ] Given a player has not chosen a shell in the match, then the standard shell is
  selected.
- [ ] Given a powerful shell explodes, then its explosion and crater are larger than
  those of a standard shell.
- [ ] Given a light shell explodes, then its explosion and crater are smaller than those
  of a standard shell.
- [ ] Given a shell has limited uses, then the number left is visible, and it cannot be
  selected when none is left.

## Constraints

- Both players have the same shells at the start of a match.
- The shells can be chosen with every supported input method.

## Out of scope

- The special weapon (MG-025).
- Buying or unlocking weapons.

## Open questions

- Blocked: postponed by the owner. To resume, the owner must ask for more shells and say
  how they differ now that a single hit destroys a cannon, and whether they are limited.
- Depends on MG-021 and MG-022.
