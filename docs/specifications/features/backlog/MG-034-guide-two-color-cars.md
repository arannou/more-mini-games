# MG-034 — Guide two-color cars

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want some cars and garages to have two colors from level 8,
so that the advanced levels bring a new difficulty.

## Context

From level 8, the destination of some cars is a combination of two colors instead of a
single one.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given a round at level 7 or below, then every car and garage has one color.
- [ ] Given a round at level 8 or above, then at least one garage has two colors, and at least
  one car has the same two colors.
- [ ] Given a two-color car, when it arrives at the garage with the same two colors, then the
  arrival is correct, whatever the order in which the colors are shown.
- [ ] Given a two-color car, when it arrives at a garage that shares only one of its colors,
  then it is a mistake.
- [ ] Given a one-color car, when it arrives at a two-color garage that includes its color,
  then it is a mistake.
- [ ] Given a round, then no two garages have the same color or combination.
- [ ] Given a two-color car arrives correctly, then it is worth the same points as a one-color
  car.

## Constraints

- Both colors of a car stay recognizable while it moves, on the smallest supported
  smartphone.
- Combinations must not be told apart by color alone.

## Out of scope

- Cars or garages with more than two colors.

## Open questions

- None. Depends on MG-033.
