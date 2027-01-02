# MG-023 — Allow for the wind in Bang! Bang!

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to see the wind and have it push my shots,
so that I have to adapt my aim to changing conditions.

## Context

The wind has a direction and a strength, which both can change. A strong wind makes a
shot harder to predict.

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given it is a player's turn, then the direction and strength of the wind are
  visible before they fire.
- [ ] Given the wind blows to the right or left, when a projectile is in the air, then
  it is pushed that way.
- [ ] Given the same angle and power, when the wind is stronger, then the projectile is
  pushed further.
- [ ] Given there is no wind, then the projectile is not pushed to either side, and the
  display says so.
- [ ] Given a projectile is in the air, then the wind does not change until it lands.
- [ ] Given the wind changes, then the display shows the new wind before the next shot.

## Constraints

- The direction and strength must not be shown by color or animation alone.
- The strongest wind must still leave both players able to hit each other.

## Out of scope

- Wind that changes with height or place.
- Effects of the wind on tanks or terrain.

## Open questions

- Depends on MG-021.
- See the [decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md),
  question 8.
