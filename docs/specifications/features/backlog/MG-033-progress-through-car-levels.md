# MG-033 — Progress through Train of Thought levels

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to reach harder levels when I make few mistakes,
so that the game stays challenging as I improve.

## Context

The game has 14 levels. They bring more garages, more cars and a faster pace, and allow
fewer mistakes at the end. This story covers levels 1 to 13 with one-color cars.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given a player has never played, when they start the game, then they play level 1.
- [ ] Given a level from 1 to 13, then its round has the numbers of garages and cars given in
  the levels table of the design.
- [ ] Given two levels, then the cars of the higher one start at a faster pace.
- [ ] Given a round at level N, when a car reaches its garage, then the score goes up by
  100 × N points.
- [ ] Given a round starts, then the number of mistakes allowed is visible: 3 up to level 10,
  2 at levels 11 and 12, and 1 at level 13.
- [ ] Given the mistakes go beyond the number allowed, then the round continues to its last
  car, and the player can see that the next level will not be unlocked.
- [ ] Given a round ends within the mistakes allowed, then the result says so, the next level is
  unlocked and the player can start it.
- [ ] Given a round ends with too many mistakes, then the result says so and the player can
  retry the same level.
- [ ] Given several levels are unlocked, then the player can choose any of them to play.
- [ ] Given the player comes back later on the same device, then the unlocked levels are
  kept.
- [ ] Given the stored progress is missing or invalid, then the game starts at level 1 without
  an error.
- [ ] Given the player deletes their game data in the settings, then only level 1 is
  unlocked.

## Constraints

- Every junction stays easy to tap at the highest level, on the smallest supported
  smartphone.
- The levels are described as data, so that they can be adjusted after play tests.

## Out of scope

- Level 14 and its sublevels (MG-036).
- Two-color cars (MG-034).
- Keeping progress from one device to another.

## Open questions

- None. Depends on MG-032.
