# MG-029 — Play Bang! Bang! against the computer

**Status:** Backlog
**Priority:** TBD

## User story

As a player on my own,
I want to play against the computer,
so that I can enjoy Bang! Bang! without a second player.

## Context

The original can be played by one person against the computer. The owner wants the same
choice in the remake: alone against the computer, or two players on the same device.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[follow-up decisions](../../../decisions/2027-01-02-bang-bang-follow-up.md), question 1

## Acceptance criteria

- [ ] Given Bang! Bang! is opened, then the player can choose between two players and
  playing against the computer.
- [ ] Given the player chose the computer, when it is the computer's turn, then it aims
  and fires by itself, and the player cannot use the fire control.
- [ ] Given the computer fires, then its shell follows the same rules for gravity, wind
  and terrain as the player's.
- [ ] Given the computer misses, then its next shots tend to land closer to the target.
- [ ] Given several matches are played, then the computer does not always hit with its
  first shot.
- [ ] Given a match or a series ends, then the result says whether the player or the
  computer won.

## Constraints

- The computer works without a network connection.

## Out of scope

- Playing online.

## Open questions

- [Follow-up decisions](../../../decisions/2027-01-02-bang-bang-follow-up.md), question 2,
  has a current choice for the computer's strength that applies until it is answered.
- Depends on MG-021. The result of a series also depends on MG-028.
