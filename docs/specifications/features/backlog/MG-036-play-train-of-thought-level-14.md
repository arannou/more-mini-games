# MG-036 — Play Train of Thought level 14

**Status:** Backlog
**Priority:** TBD

## User story

As a player who has completed level 13,
I want level 14 to have sublevels with more and more trains,
so that I can keep improving at the highest level.

## Context

Level 14 is the last one. Its sublevels continue the progression, with up to 90 trains in a
round.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[open decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given the player completes level 13, then the first sublevel of level 14 is unlocked.
- [ ] Given the sublevels 1, 2, 3 and 4, then their rounds have 75, 80, 85 and 90 trains.
- [ ] Given a round of level 14, then the level and the sublevel are visible.
- [ ] Given a train reaches its station at any sublevel, then it is worth 1,400 points.
- [ ] Given a round ends with at most 1 mistake, then the player moves up a sublevel, if there
  is one.
- [ ] Given a round ends with 2 or 3 mistakes, then the player stays at the same sublevel.
- [ ] Given a round ends with 4 mistakes or more, then the player goes down a sublevel, but
  never below the first.
- [ ] Given the player completes the last sublevel with at most 1 mistake, then the result
  congratulates them for completing the game, and they can play it again.
- [ ] Given the player comes back later on the same device, then their sublevel is kept.

## Constraints

- A round with 90 trains runs smoothly on a smartphone.

## Out of scope

- Levels beyond 14.

## Open questions

- [Decisions](../../../decisions/2027-01-02-train-of-thought.md), question 5. The criteria follow the
  suggestion and change if the answer does.
- Depends on MG-033 and MG-034.
