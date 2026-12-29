# MG-004 — Play Bow and Arrow level 2

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to distinguish red targets from yellow balloons,
so that I can complete a more demanding Bow and Arrow practice level.

## Context

Level 2 places balloons at different heights and introduces red targets and
yellow balloons that the player must avoid.

Source: [Bow and Arrow design](../../../functional/mini-games/bow-and-arrow.md)

## Acceptance criteria

- [ ] Given level 2 starts, then red and yellow balloons appear at different
  vertical positions.
- [ ] Given the player shoots, then red balloons are the targets to pop and
  yellow balloons are not targets.
- [ ] Given the player completes the level objective, then the level ends as
  complete.
- [ ] The player can use the supported mouse and touch controls to aim and
  shoot.

## Constraints

- Keep the yellow balloons visually distinct from the red targets.
- Reuse the Bow and Arrow shooting controls unless a level-specific change is
  required.

## Out of scope

- Later adventure levels.

## Open questions

- How many red and yellow balloons appear, and what is the exact completion
  condition? there is only 3 yellow balloons. There are 10 red ones
- How does level 2 start after level 1? : with a "Next level" button
- How many arrows does the player get? : the bag is refilled to 15 before each
  level
