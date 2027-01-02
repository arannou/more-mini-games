# MG-029 — Play Bang! Bang! against the computer

**Status:** Blocked
**Priority:** TBD

## User story

As a player on my own,
I want to play against the computer,
so that I can enjoy Bang! Bang! without a second player.

## Context

The original can be played by one person against the computer. The owner's answer about
it can be read two ways.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 1

## Acceptance criteria

- [ ] Given Bang! Bang! is opened, then the player can choose between two players and
  playing against the computer.
- [ ] Given the player chose the computer, when it is the computer's turn, then it aims
  and fires by itself, and the player cannot use the fire control.
- [ ] Given the computer fires, then its shell follows the same rules for gravity, wind
  and terrain as the player's.
- [ ] Given the computer is playing, then it does not hit its target on every shot.
- [ ] Given a match or a series ends, then the result says whether the player or the
  computer won.

## Constraints

- The computer works without a network connection.

## Out of scope

- Playing online.

## Open questions

- Blocked: [Follow-up decisions](../../../decisions/2027-01-02-bang-bang-follow-up.md),
  question 1, must confirm that this story is wanted, and question 2 must say how strong
  the computer is.
- Depends on MG-021. The result of a series also depends on MG-028.
