# MG-035 — Adapt the pace of the cars

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want cars to arrive faster when I do well and slower after a mistake,
so that the difficulty follows how I am playing.

## Context

The pace changes during a round. Lumosity describes it as the time between two departures,
so this story changes how often cars enter, not how fast they move.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given several cars in a row arrive correctly, then the time before the next cars enter
  gets shorter.
- [ ] Given a mistake, then the time before the next cars enter gets longer.
- [ ] Given a mistake has slowed the cars, when the next cars arrive correctly, then the
  pace rises again.
- [ ] Given a player keeps doing well, then the pace never goes beyond the maximum of the
  level.
- [ ] Given a player keeps making mistakes, then the pace never goes below the minimum of the
  level.
- [ ] Given the pace changes, then the cars already on the network keep their speed.
- [ ] Given a new round starts, then it starts at the normal pace of its level.

## Constraints

- Even at the fastest pace, the player has time to change a junction between two cars.
- The number of cars in the round does not depend on the pace.

## Out of scope

- Changing the level during a round.

## Open questions

- None. Depends on MG-033.
