# MG-014 — Retry a lost level

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to retry the Bow and arrow level I just lost,
so that I do not have to win the earlier levels again.

## Context

Today, losing any level offers only "Play again", which starts a new game at
level 1.

Source: [Decisions of 2026-12-29](../../../decisions/2026-12-29-levels-and-keyboard.md),
question 1

## Acceptance criteria

- [ ] Given the player loses level 2, when the result is shown, then the player can
  retry level 2 directly.
- [ ] Given the player retries a level, then it starts again with its balloons back
  and 15 arrows in the bag.
- [ ] Given the player retries level 2, then the score goes back to what it was when
  level 2 started, so points from the lost attempt are not kept.
- [ ] Given the player loses level 1, then playing again starts level 1 with a score
  of 0, as today.

## Constraints

- The score stays the sum of a played game, all levels considered.

## Out of scope

- Choosing a level from the collection or the detail page.
- Limiting the number of retries.

## Open questions

- None
