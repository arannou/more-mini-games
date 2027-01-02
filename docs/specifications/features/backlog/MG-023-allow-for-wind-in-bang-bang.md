# MG-023 — Allow for the wind in Bang! Bang!

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to see the wind and have it push my shots,
so that I have to adapt my aim to the conditions of each match.

## Context

The wind has a direction and a strength. Both change for each match, and a strong wind
makes a shot harder to predict.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 8

## Acceptance criteria

- [ ] Given it is a player's turn, then the direction and strength of the wind are
  visible before they fire.
- [ ] Given the wind blows to the right or left, when a shell is in the air, then it is
  pushed that way.
- [ ] Given the same angle and velocity, when the wind is stronger, then the shell is
  pushed further.
- [ ] Given there is no wind, then the shell is not pushed to either side, and the
  display says so.
- [ ] Given a match is being played, then the wind stays the same until the match ends.
- [ ] Given a new match starts, then a new direction and strength are drawn at random
  and shown.

## Constraints

- The direction and strength must not be shown by color or animation alone.
- The strongest wind must still leave both players able to hit each other.

## Out of scope

- Wind that changes with height or place.
- Effects of the wind on the cannons or terrain.

## Open questions

- Depends on MG-021.
